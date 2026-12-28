import { APIError, type CollectionConfig } from "payload";
import { allow, allowField } from "../access/collection-access";
import { adminOpenTo } from "../access/allowlist";
import { can, canUseAdmin, idOf, type Person } from "../access/can";
import { resetEmail, sendInvite, unusablePassword } from "../accounts/emails";
import { permissionOptions, roleOptions } from "../access/permissions";
import { auditDelete, writeAudit } from "../hooks/audit";

const accessFields = ["roles", "permissions", "companies", "turnedOff"] as const;

/** A list field's plain values: Company links may arrive as loaded records. */
const plain = (list: unknown) => ((list as unknown[] | null | undefined) ?? []).map(idOf);
const sameList = (a: unknown, b: unknown) => JSON.stringify(plain(a).sort()) === JSON.stringify(plain(b).sort());

/**
 * Accounts for everyone who uses /admin, all Roles in one collection. Who holds which Roles and direct
 * Permissions lives here; what they mean lives in `access/permissions.ts`.
 *
 * None of these fields is saved to the login token (no `saveToJWT`): Payload reloads the account from the
 * database on every request, so a removed Role stops working on the person's next request.
 *
 * Nobody signs up: the Admin creates each account, and the person gets an invite to set their own password.
 * Codes from an authenticator app (payload-totp, set up in payload.config.ts) are required by Role: see
 * `mfa` in `access/permissions.ts`.
 */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Account", plural: "Accounts" },
  admin: {
    useAsTitle: "email",
    defaultColumns: ["email", "name", "roles", "turnedOff"],
  },
  auth: {
    // Sessions (Payload's default) let turning an account off end its logins at once.
    useSessions: true,
    // Logins last 7 days.
    tokenExpiration: 7 * 24 * 60 * 60,
    // No lockout after wrong passwords (Payload's default is 5 tries), and so none after wrong codes either.
    maxLoginAttempts: 0,
    forgotPassword: { generateEmailSubject: resetEmail.subject, generateEmailHTML: resetEmail.html },
  },
  access: {
    admin: ({ req }) => canUseAdmin(req.user as Person | null),
    read: allow("users.read"),
    create: allow("users.create"),
    update: allow("users.update"),
    delete: allow("users.delete"),
    // Payload would let any logged-in person unlock any account.
    unlock: allow("users.manageAccess"),
  },
  endpoints: [
    {
      // "Send invite again" on an account: a fresh 7-day link; the old one stops working.
      path: "/:id/invite",
      method: "post",
      handler: async (req) => {
        if (can(req.user as Person | null, "users.create") !== true) {
          return Response.json({ message: "Only the Admin can send invites." }, { status: 403 });
        }
        const user = await req.payload.findByID({ collection: "users", id: String(req.routeParams?.id), req });
        if (user.turnedOff) {
          return Response.json({ message: "This account is turned off. Turn it back on first." }, { status: 400 });
        }
        if (String(user.id) === String(req.user?.id)) {
          return Response.json({ message: "Use \"Forgot password?\" for your own account." }, { status: 400 });
        }
        try {
          await sendInvite(req, user);
        } catch (err) {
          req.payload.logger.error({ err, msg: `The invite to ${user.email} wasn't sent.` });
          return Response.json({ message: "The invite wasn't sent. Try again later." }, { status: 502 });
        }
        return Response.json({ message: `Invite sent to ${user.email}.` });
      },
    },
  ],
  fields: [
    {
      name: "invite",
      type: "ui",
      admin: { components: { Field: "/payload/admin/AccountInvite#AccountInvite" } },
    },
    { name: "name", type: "text" },
    {
      name: "roles",
      type: "select",
      hasMany: true,
      options: roleOptions,
      access: { create: allowField("users.manageAccess"), update: allowField("users.manageAccess") },
      admin: { position: "sidebar", description: "A person can hold several Roles." },
    },
    {
      name: "permissions",
      label: "Direct Permissions",
      type: "select",
      hasMany: true,
      options: permissionOptions,
      access: { create: allowField("users.manageAccess"), update: allowField("users.manageAccess") },
      admin: { position: "sidebar", description: "One-off Permissions on top of the Roles." },
    },
    {
      name: "companies",
      label: "Linked Companies",
      type: "relationship",
      relationTo: "companies",
      hasMany: true,
      access: { create: allowField("users.manageAccess"), update: allowField("users.manageAccess") },
      admin: {
        position: "sidebar",
        allowCreate: false,
        allowEdit: false,
        description: "The Companies a Company Rep manages. Removing one leaves its Jobs on the site.",
      },
    },
    {
      name: "turnedOff",
      label: "Turned off",
      type: "checkbox",
      defaultValue: false,
      access: { create: allowField("users.manageAccess"), update: allowField("users.manageAccess") },
      admin: {
        position: "sidebar",
        description: "Logs the person out at once and stops them logging in. Their content stays on the site.",
      },
    },
  ],
  hooks: {
    beforeOperation: [
      ({ args, operation, req }) => {
        // An account created by a logged-in person (in practice the Admin, in /admin or through actAs) gets
        // an invite and a password nobody knows, whatever was sent. Accounts the system creates with no
        // person (the first one, imports, seeds) keep the password they were given.
        if (operation === "create" && req.user) {
          args.data = { ...args.data, password: unusablePassword() };
          req.context.sendInvite = true;
        }
        return args;
      },
    ],
    beforeLogin: [
      ({ user }) => {
        if (user.turnedOff) throw new APIError("This account is turned off.", 401, null, true);
        if (!adminOpenTo(user.email)) throw new APIError("The admin panel is closed for now.", 401, null, true);
        return user;
      },
    ],
    beforeChange: [
      async ({ data, operation, originalDoc, req }) => {
        // The very first account (Payload's create-first-user screen, or a fresh database) is the Admin.
        if (operation === "create" && (await req.payload.count({ collection: "users", req })).totalDocs === 0) {
          data.roles = ["admin"];
          data.turnedOff = false;
        }
        if (operation === "update" && originalDoc && String(originalDoc.id) === String(req.user?.id)) {
          // Guard against locking everyone out: the Admin can't turn off or demote their own account.
          if (data.turnedOff === true && !originalDoc.turnedOff) {
            throw new APIError("You can't turn off your own account.", 400, null, true);
          }
          const removesOwnAdmin = originalDoc.roles?.includes("admin") && data.roles && !data.roles.includes("admin");
          if (removesOwnAdmin) {
            throw new APIError("You can't remove the Admin Role from your own account.", 400, null, true);
          }
        }
        // Turning an account off ends every login it has, so the person is out on their next request.
        if (data.turnedOff === true && !originalDoc?.turnedOff) data.sessions = [];
        return data;
      },
    ],
    afterChange: [
      async ({ doc, operation, previousDoc, req }) => {
        const changed = accessFields.filter((f) =>
          f === "turnedOff" ? Boolean(doc[f]) !== Boolean(previousDoc?.[f]) : !sameList(doc[f], previousDoc?.[f]),
        );
        if (changed.length > 0) {
          const pick = (d: Record<string, unknown> | undefined) =>
            Object.fromEntries(changed.map((f) => [f, f === "turnedOff" ? Boolean(d?.[f]) : plain(d?.[f])]));
          await writeAudit(req, {
            action: "accessChanged",
            collection: "users",
            doc,
            titleField: "email",
            changes: { before: operation === "create" ? null : pick(previousDoc), after: pick(doc) },
          });
        }
        return doc;
      },
      // Last, so nothing after it can undo the account once the email is out. A failed email doesn't undo
      // the account either: it's logged, and the Admin can use "Send invite again".
      async ({ doc, operation, req }) => {
        if (operation === "create" && req.context.sendInvite) {
          req.context.sendInvite = false;
          try {
            await sendInvite(req, doc);
          } catch (err) {
            req.payload.logger.error({ err, msg: `The invite to ${doc.email} wasn't sent.` });
          }
        }
        return doc;
      },
    ],
    beforeDelete: [
      ({ id, req }) => {
        // Same lockout guard as above; the audit entry also can't name an account that no longer exists.
        if (req.user && String(req.user.id) === String(id)) {
          throw new APIError("You can't delete your own account.", 400, null, true);
        }
      },
    ],
    afterDelete: [auditDelete("email")],
  },
};
