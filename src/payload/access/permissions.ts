/**
 * Permissions and Roles, defined in code (ADR 0001). Who holds which Roles and direct Permissions lives on
 * each account in the database; what a Role means lives here.
 *
 * A Permission is one action plus a reach, written `<action>:<reach>`, such as `team-members.update:all`
 * or `users.read:own`. A Role is a named bundle of Permissions.
 */

/** Programs that take Program applications. The `program:<id>` reach names one of them. */
export const programs = [
  { id: "leap", label: "Leap" },
  { id: "fellows", label: "Fellows" },
] as const;
export type ProgramId = (typeof programs)[number]["id"];

/** How far a Permission reaches: every record, the person's own, their linked Companies', or one program's. */
export type Reach = "all" | "own" | "linkedCompanies" | `program:${ProgramId}`;

/** Every action someone can be allowed, as `<collection>.<action>`. Later tickets add theirs here. */
export const actions = [
  "team-members.read",
  "team-members.create",
  "team-members.update",
  "team-members.delete",
  "events.read",
  "events.create",
  "events.update",
  "events.delete",
  "companies.read",
  "companies.create",
  "companies.update",
  "companies.delete",
  "jobs.read",
  "jobs.create",
  "jobs.update",
  "jobs.takeDown",
  "jobs.delete",
  "media.create",
  "media.update",
  "media.delete",
  "media.uploadSvg",
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
  "users.manageAccess",
  "audit-log.read",
] as const;
export type Action = (typeof actions)[number];

export type Permission = `${Action}:${Reach}`;

/** Every Permission there is, with the label the Admin sees when giving one directly. */
export const permissions = {
  "team-members.read:all": "Team Members: see drafts",
  "team-members.create:all": "Team Members: create",
  "team-members.update:all": "Team Members: edit and publish",
  "team-members.delete:all": "Team Members: delete",
  "events.read:all": "Events: see drafts",
  "events.create:all": "Events: create",
  "events.update:all": "Events: edit and publish",
  "events.delete:all": "Events: delete",
  "companies.read:all": "Companies: see drafts",
  "companies.create:all": "Companies: create",
  "companies.update:all": "Companies: edit and publish",
  "companies.delete:all": "Companies: delete",
  "jobs.read:all": "Jobs: see Closed and Taken down",
  "jobs.create:all": "Jobs: create",
  "jobs.update:all": "Jobs: edit and close",
  "jobs.takeDown:all": "Jobs: take down and restore",
  "jobs.delete:all": "Jobs: delete",
  "companies.read:linkedCompanies": "Companies: see drafts of linked Companies",
  "companies.update:linkedCompanies": "Companies: edit logo, website, description and tags of linked Companies",
  "jobs.read:linkedCompanies": "Jobs: see linked Companies' Closed and Taken down",
  "jobs.create:linkedCompanies": "Jobs: create for linked Companies",
  "jobs.update:linkedCompanies": "Jobs: edit and close linked Companies' Jobs",
  "media.create:all": "Images: upload",
  "media.update:all": "Images: edit any",
  "media.delete:all": "Images: delete any",
  "media.uploadSvg:all": "Images: upload SVG",
  "users.read:own": "Accounts: see own",
  "users.update:own": "Accounts: edit own (email, password)",
  "users.read:all": "Accounts: see all",
  "users.create:all": "Accounts: create",
  "users.update:all": "Accounts: edit any",
  "users.delete:all": "Accounts: delete",
  "users.manageAccess:all": "Accounts: change Roles, direct Permissions, Company links and Turned off",
  "audit-log.read:all": "Audit log: read",
} as const satisfies Partial<Record<Permission, string>>;
export type DefinedPermission = keyof typeof permissions;

const allPermissions = Object.keys(permissions) as DefinedPermission[];

export const ownAccount: readonly DefinedPermission[] = ["users.read:own", "users.update:own"];

/**
 * The four Roles. A person can hold several; their Permissions add up.
 * `mfa`: holding the Role means logging in with a code from an authenticator app as well as the password.
 */
export const roles = {
  admin: { label: "Admin", mfa: true, permissions: allPermissions },
  editor: {
    label: "Editor",
    mfa: true,
    permissions: [
      ...ownAccount,
      "team-members.read:all",
      "team-members.create:all",
      "team-members.update:all",
      "team-members.delete:all",
      "events.read:all",
      "events.create:all",
      "events.update:all",
      "events.delete:all",
      "companies.read:all",
      "companies.create:all",
      "companies.update:all",
      "companies.delete:all",
      "jobs.read:all",
      "jobs.create:all",
      "jobs.update:all",
      "jobs.takeDown:all",
      "jobs.delete:all",
      "media.create:all",
      "media.update:all",
      "media.delete:all",
      "media.uploadSvg:all",
    ],
  },
  // Reaches only the Companies on the person's account (`companies` in collections/Users.ts).
  companyRep: {
    label: "Company Rep",
    mfa: false,
    permissions: [
      ...ownAccount,
      "companies.read:linkedCompanies",
      "companies.update:linkedCompanies",
      "jobs.read:linkedCompanies",
      "jobs.create:linkedCompanies",
      "jobs.update:linkedCompanies",
    ],
  },
  author: { label: "Author", mfa: false, permissions: [...ownAccount] },
} as const satisfies Record<string, { label: string; mfa: boolean; permissions: readonly DefinedPermission[] }>;
export type RoleId = keyof typeof roles;

/**
 * For reaches narrower than "all": which field of a record ties it to the person (`own`), to a Company
 * (`linkedCompanies`) or to a program (`program:<id>`). A collection must be listed here before any
 * Permission with that reach can be checked against it.
 */
export const reachFields: Partial<Record<string, Partial<Record<"own" | "linkedCompanies" | "program", string>>>> = {
  users: { own: "id" },
  companies: { linkedCompanies: "id" },
  jobs: { linkedCompanies: "company" },
};

export const roleOptions = Object.entries(roles).map(([value, r]) => ({ value, label: r.label }));
export const permissionOptions = Object.entries(permissions).map(([value, label]) => ({ value, label }));
