import { APIError, type CollectionConfig } from "payload";
import { allow, allowField } from "../access/collection-access";
import { canUseAdmin, type Person } from "../access/can";
import { permissionOptions, roleOptions } from "../access/permissions";
import { auditDelete, writeAudit } from "../hooks/audit";

const accessFields = ["roles", "permissions", "turnedOff"] as const;

const sameList = (a: unknown, b: unknown) =>
  JSON.stringify([...((a as string[]) ?? [])].sort()) === JSON.stringify([...((b as string[]) ?? [])].sort());

/**
 * Accounts for everyone who uses /admin, all Roles in one collection. Who holds which Roles and direct
 * Permissions lives here; what they mean lives in `access/permissions.ts`.
 *
 * None of these fields is saved to the login token (no `saveToJWT`): Payload reloads the account from the
 * database on every request, so a removed Role stops working on the person's next request.
 * Invites and MFA arrive with the Accounts ticket; Company links with the Companies ticket.
 */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Account", plural: "Accounts" },
  admin: { useAsTitle: "email", defaultColumns: ["email", "roles", "turnedOff"] },
  // Sessions (Payload's default) let turning an account off end its logins at once.
  auth: { useSessions: true },
  access: {
    admin: ({ req }) => canUseAdmin(req.user as Person | null),
    read: allow("users.read"),
    create: allow("users.create"),
    update: allow("users.update"),
    delete: allow("users.delete"),
    // Payload would let any logged-in person unlock any account.
    unlock: allow("users.manageAccess"),
  },
  fields: [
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
    beforeLogin: [
      ({ user }) => {
        if (user.turnedOff) throw new APIError("This account is turned off.", 401, null, true);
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
            Object.fromEntries(changed.map((f) => [f, d?.[f] ?? (f === "turnedOff" ? false : [])]));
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
