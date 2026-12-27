import type { CollectionConfig } from "payload";
import { allow } from "../access/collection-access";

export const auditActions = [
  { label: "Published", value: "published" },
  { label: "Unpublished", value: "unpublished" },
  { label: "Taken down", value: "takenDown" },
  { label: "Restored", value: "restored" },
  { label: "Deleted", value: "deleted" },
  { label: "Access changed", value: "accessChanged" },
] as const;
export type AuditAction = (typeof auditActions)[number]["value"];

/**
 * Who did what, to which record, when. Only the Admin reads it. Nobody creates, edits or deletes entries
 * through the API or /admin: only the hooks in `hooks/audit.ts` write them.
 */
export const AuditLog: CollectionConfig = {
  slug: "audit-log",
  labels: { singular: "Audit entry", plural: "Audit log" },
  admin: {
    useAsTitle: "summary",
    defaultColumns: ["createdAt", "action", "summary", "personEmail", "viaAssistant"],
  },
  defaultSort: "-createdAt",
  access: {
    read: allow("audit-log.read"),
    create: () => false,
    update: () => false,
    delete: () => false,
  },
  fields: [
    { name: "action", type: "select", required: true, options: [...auditActions] },
    { name: "summary", type: "text", required: true },
    { name: "collection", type: "text", required: true },
    { name: "recordId", label: "Record id", type: "text", required: true },
    { name: "recordTitle", label: "Record", type: "text" },
    // The account may later be deleted; the email keeps the entry readable.
    { name: "person", type: "relationship", relationTo: "users" },
    { name: "personEmail", label: "By", type: "text", admin: { description: "Empty for system tasks." } },
    { name: "viaAssistant", label: "Via Assistant", type: "checkbox", defaultValue: false },
    { name: "changes", type: "json", admin: { description: "Before and after, for access changes." } },
  ],
  timestamps: true,
};
