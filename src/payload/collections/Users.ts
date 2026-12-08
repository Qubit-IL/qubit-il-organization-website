import type { CollectionConfig } from "payload";

/** Accounts for everyone who uses /admin. Roles, invites and MFA arrive with the Permissions and Accounts tickets. */
export const Users: CollectionConfig = {
  slug: "users",
  admin: { useAsTitle: "email" },
  auth: true,
  fields: [],
};
