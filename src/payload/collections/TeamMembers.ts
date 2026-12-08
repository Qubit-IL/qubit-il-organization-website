import type { CollectionConfig } from "payload";
import { revalidateOnChange } from "../hooks/revalidate";

export const TEAM_MEMBERS_TAG = "team-members";

export const teamGroups = [
  { label: "Leadership", value: "leadership" },
  { label: "Board", value: "board" },
  { label: "Team", value: "team" },
] as const;

/** Someone shown on the About page. A card on the site, not an account. */
export const TeamMembers: CollectionConfig = {
  slug: "team-members",
  labels: { singular: "Team Member", plural: "Team Members" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "group", "title", "order", "_status"],
  },
  defaultSort: "order",
  // Draft / Published. No autosave: Publish puts changes live.
  versions: { drafts: true },
  access: {
    // Visitors see only published Team Members. Real Permissions arrive with the Permissions ticket.
    read: ({ req }) => (req.user ? true : { _status: { equals: "published" } }),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "title", type: "text", admin: { description: "Shown under the name, such as CEO. Optional." } },
    { name: "photo", type: "upload", relationTo: "media", required: true },
    {
      name: "linkedin",
      label: "LinkedIn",
      type: "text",
      validate: (value: string | null | undefined) =>
        !value || /^https:\/\/([a-z]+\.)?linkedin\.com\//.test(value) || "Use a full LinkedIn address, starting with https://",
    },
    {
      name: "group",
      type: "select",
      required: true,
      options: [...teamGroups],
      admin: { position: "sidebar" },
    },
    {
      name: "order",
      label: "Display order",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower comes first within its group." },
    },
  ],
  hooks: revalidateOnChange(TEAM_MEMBERS_TAG),
};
