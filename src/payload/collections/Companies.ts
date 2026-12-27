import { APIError, type CollectionConfig } from "payload";
import { allow, allowOrPublished, hiddenUnless } from "../access/collection-access";
import { auditDelete, auditPublishing } from "../hooks/audit";
import { revalidateOnChange } from "../hooks/revalidate";

export const COMPANIES_TAG = "companies";

export const companyKinds = [
  { label: "Business", value: "business" },
  { label: "Academia", value: "academia" },
] as const;

/** The ecosystem directory's technology tags, in display order. */
export const companyTags = [
  { label: "Hardware", value: "hardware" },
  { label: "Software", value: "software" },
  { label: "Communication", value: "communication" },
  { label: "Cryptography", value: "cryptography" },
  { label: "Error mitigation", value: "error-mitigation" },
  { label: "Sensing", value: "sensing" },
] as const;

/** Early-stage startups that aren't Members yet, shown in their own panel on the ecosystem page. */
export const startupTiers = [
  { label: "LEAP graduate", value: "leap-graduate" },
  { label: "Emerging startup", value: "emerging-startup" },
] as const;

const publishing = auditPublishing("name");
const revalidate = revalidateOnChange(COMPANIES_TAG);

/** An organization in the ecosystem directory: a business or an academic institution. */
export const Companies: CollectionConfig = {
  slug: "companies",
  labels: { singular: "Company", plural: "Companies" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "kind", "member", "partner", "order", "_status"],
    hidden: hiddenUnless("companies.update"),
  },
  defaultSort: "order",
  // Draft / Published. No autosave: Publish puts changes live.
  versions: { drafts: true, maxPerDoc: 50 },
  access: {
    // Everyone sees published Companies; drafts only with the Permission.
    read: allowOrPublished("companies.read"),
    // Version history holds drafts, so it needs the Permission (Payload would let any logged-in person in).
    readVersions: allow("companies.read"),
    create: allow("companies.create"),
    update: allow("companies.update"),
    delete: allow("companies.delete"),
  },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "logo",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: { description: "White on a transparent background, best as SVG or PNG; the site darkens it in light mode." },
    },
    {
      name: "website",
      type: "text",
      validate: (value: string | null | undefined) =>
        !value || /^https?:\/\/\S+\.\S+/.test(value) || "Use a full web address, starting with https://",
    },
    {
      name: "description",
      label: "Short description",
      type: "textarea",
      maxLength: 300,
      admin: { description: "One or two sentences. Optional." },
    },
    {
      name: "tags",
      label: "Technology tags",
      type: "select",
      hasMany: true,
      options: [...companyTags],
    },
    {
      name: "kind",
      type: "select",
      required: true,
      defaultValue: "business",
      options: [...companyKinds],
      admin: { position: "sidebar" },
    },
    {
      name: "member",
      type: "checkbox",
      defaultValue: false,
      admin: { position: "sidebar", description: "A member of Qubit-IL." },
    },
    {
      name: "partner",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Works with Qubit-IL on its programs or supports it. A Partner that isn't a Member is listed only under Partners.",
      },
    },
    {
      name: "startupTier",
      label: "LEAP graduate or emerging startup",
      type: "select",
      options: [...startupTiers],
      admin: {
        position: "sidebar",
        description:
          "Lists the Company under LEAP Graduates & Emerging Startups instead of Ecosystem companies. A Member is listed as a Member either way.",
      },
    },
    {
      name: "leapCohort",
      label: "LEAP cohort",
      type: "number",
      min: 1,
      admin: {
        position: "sidebar",
        description: "The number of the cohort, such as 1.",
        condition: (data) => data?.startupTier === "leap-graduate",
      },
      validate: (value: number | null | undefined, { siblingData }: { siblingData: { startupTier?: string | null } }) => {
        if (siblingData?.startupTier !== "leap-graduate") return true;
        return (Number.isInteger(value) && value! >= 1) || "Enter the cohort's number, such as 1";
      },
    },
    {
      name: "order",
      label: "Display order",
      type: "number",
      required: true,
      defaultValue: 0,
      admin: { position: "sidebar", description: "Lower comes first in each list of logos." },
    },
    {
      name: "legacyId",
      label: "Old site id",
      type: "text",
      index: true,
      admin: { position: "sidebar", readOnly: true, description: "Set by the import from the old site." },
    },
  ],
  hooks: {
    beforeChange: [...publishing.beforeChange],
    afterChange: [...publishing.afterChange, ...revalidate.afterChange],
    // A Job needs its Company, so the database would refuse with an unreadable error.
    beforeDelete: [
      async ({ id, req }) => {
        const { totalDocs } = await req.payload.count({ collection: "jobs", where: { company: { equals: id } }, req });
        if (totalDocs) throw new APIError("This Company has Jobs, so it can't be deleted. Delete its Jobs first, or unpublish the Company.", 400, null, true);
      },
    ],
    afterDelete: [auditDelete("name"), ...revalidate.afterDelete],
  },
};
