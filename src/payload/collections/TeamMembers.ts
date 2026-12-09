import type { CollectionConfig } from "payload";
import { allow, allowOrPublished, hiddenUnless } from "../access/collection-access";
import { auditDelete, auditPublishing } from "../hooks/audit";
import { revalidateOnChange } from "../hooks/revalidate";

export const TEAM_MEMBERS_TAG = "team-members";

export const teamGroups = [
  { label: "Leadership", value: "leadership" },
  { label: "Board", value: "board" },
  { label: "Team", value: "team" },
] as const;

const publishing = auditPublishing("name");
const revalidate = revalidateOnChange(TEAM_MEMBERS_TAG);

/** Someone shown on the About page. A card on the site, not an account. */
export const TeamMembers: CollectionConfig = {
  slug: "team-members",
  labels: { singular: "Team Member", plural: "Team Members" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "group", "title", "order", "_status"],
    hidden: hiddenUnless("team-members.update"),
  },
  defaultSort: "order",
  // Draft / Published. No autosave: Publish puts changes live.
  versions: { drafts: true },
  access: {
    // Everyone sees published Team Members; drafts only with the Permission.
    read: allowOrPublished("team-members.read"),
    // Version history holds drafts, so it needs the Permission (Payload would let any logged-in person in).
    readVersions: allow("team-members.read"),
    create: allow("team-members.create"),
    update: allow("team-members.update"),
    delete: allow("team-members.delete"),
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
  hooks: {
    beforeChange: [...publishing.beforeChange],
    afterChange: [...publishing.afterChange, ...revalidate.afterChange],
    afterDelete: [auditDelete("name"), ...revalidate.afterDelete],
  },
};
