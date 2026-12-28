import { APIError, type CollectionAfterChangeHook, type CollectionBeforeChangeHook, type CollectionConfig, type Where } from "payload";
import { can, type Person } from "../access/can";
import { allow, allowAllOnly, guardReach, hiddenUnless, listOnlyReachable } from "../access/collection-access";
import { textEditor } from "../fields/text-editor";
import { auditDelete, writeAudit } from "../hooks/audit";
import { revalidateOnChange } from "../hooks/revalidate";
import { companyTags } from "./Companies";

export const JOBS_TAG = "jobs";

export const jobStates = [
  { label: "Open", value: "open" },
  { label: "Closed", value: "closed" },
  { label: "Taken down", value: "taken-down" },
] as const;

export const jobTypes = [
  { label: "Full-time", value: "full-time" },
  { label: "Part-time", value: "part-time" },
  { label: "Internship", value: "internship" },
] as const;

const revalidate = revalidateOnChange(JOBS_TAG);

/**
 * Taking a Job down, putting it back, and any other change while it's Taken down need `jobs.takeDown`, so whoever
 * else may edit a Job can't undo an Editor's decision. Code acting for nobody (the seed, a queued task) isn't
 * checked: the collection's access rules already keep people who aren't logged in from saving.
 */
const guardTakeDown: CollectionBeforeChangeHook = ({ data, originalDoc, req }) => {
  const involved = data.state === "taken-down" || originalDoc?.state === "taken-down";
  if (involved && req.user && !can(req.user as unknown as Person, "jobs.takeDown", { ...originalDoc, ...data })) {
    throw new APIError("Only an Editor or the Admin can take a Job down or change one that's Taken down.", 403, null, true);
  }
  return data;
};

const auditTakeDown: CollectionAfterChangeHook = async ({ collection, doc, previousDoc, req }) => {
  const was = previousDoc?.state === "taken-down";
  const now = doc.state === "taken-down";
  if (was !== now) await writeAudit(req, { action: now ? "takenDown" : "restored", collection: collection.slug, doc, titleField: "title" });
  return doc;
};

/**
 * Open positions at Companies, listed on /jobs while Open. Not to be confused with Payload's jobs queue, whose
 * entries are called queued tasks here (src/payload/jobs).
 */
export const Jobs: CollectionConfig = {
  slug: "jobs",
  labels: { singular: "Job", plural: "Jobs" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "company", "state", "closingDate", "postedAt"],
    hidden: hiddenUnless("jobs.update"),
    baseFilter: listOnlyReachable("jobs.update"),
  },
  defaultSort: "-postedAt",
  // Saved straight to live, with no drafts. Versions keep the history.
  versions: { maxPerDoc: 50 },
  access: {
    // Everyone sees Open Jobs; the rest only with the Permission.
    read: ({ req }) => {
      const result = can(req.user as unknown as Person | null, "jobs.read");
      if (result === true) return true;
      const open: Where = { state: { equals: "open" } };
      return result === false ? open : { or: [open, result] };
    },
    // A Company Rep sees their Jobs, not their history.
    readVersions: allowAllOnly("jobs.read"),
    create: allow("jobs.create"),
    update: allow("jobs.update"),
    delete: allow("jobs.delete"),
  },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "company",
      type: "relationship",
      relationTo: "companies",
      required: true,
      index: true,
      // A Company Rep picks from their linked Companies.
      filterOptions: ({ req }) => {
        const reach = can(req.user as unknown as Person | null, "companies.update");
        return typeof reach === "object" ? reach : true;
      },
    },
    { name: "description", type: "richText", required: true, editor: textEditor() },
    { name: "requirements", type: "richText", editor: textEditor() },
    {
      type: "collapsible",
      label: "How to apply",
      admin: { description: "Fill in at least one. With both, the site's Apply button opens the link." },
      fields: [
        {
          name: "applyLink",
          label: "Apply link",
          type: "text",
          validate: (value: string | null | undefined, { data }: { data: unknown }) => {
            if (value) return /^https?:\/\/\S+\.\S+/.test(value) || "Use a full web address, starting with https://";
            return Boolean((data as { applyEmail?: string | null }).applyEmail) || "Add an apply link or an apply email.";
          },
        },
        { name: "applyEmail", label: "Apply email", type: "email" },
      ],
    },
    {
      name: "state",
      type: "select",
      required: true,
      defaultValue: "open",
      index: true,
      options: [...jobStates],
      admin: {
        position: "sidebar",
        description: "Only Open Jobs show on the site. Taken down is an Editor's decision: only an Editor or the Admin can undo it.",
      },
    },
    { name: "location", type: "text", admin: { position: "sidebar", description: "City, or Remote." } },
    { name: "type", type: "select", required: true, defaultValue: "full-time", options: [...jobTypes], admin: { position: "sidebar" } },
    {
      name: "tags",
      label: "Technology tags",
      type: "select",
      hasMany: true,
      options: [...companyTags],
      admin: { position: "sidebar" },
    },
    {
      name: "closingDate",
      label: "Closing date",
      type: "date",
      admin: {
        position: "sidebar",
        date: { pickerAppearance: "dayOnly", displayFormat: "d MMM yyyy" },
        description: "The last day to apply. The Job closes by itself after it. To reopen the Job later, move or clear this date.",
      },
    },
    {
      name: "postedAt",
      label: "Posted",
      type: "date",
      defaultValue: () => new Date().toISOString(),
      admin: { position: "sidebar", readOnly: true, date: { displayFormat: "d MMM yyyy" } },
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
    beforeChange: [guardReach("jobs", "You can only post and edit Jobs of the Companies linked to your account."), guardTakeDown],
    afterChange: [auditTakeDown, ...revalidate.afterChange],
    afterDelete: [auditDelete("title"), ...revalidate.afterDelete],
  },
};
