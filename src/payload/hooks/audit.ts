import type {
  CollectionSlug,
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
  PayloadRequest,
  TypeWithID,
} from "payload";
import type { AuditAction } from "../collections/AuditLog";

type Entry = {
  action: AuditAction;
  collection: string;
  doc: Record<string, unknown> & TypeWithID;
  titleField?: string;
  changes?: Record<string, unknown>;
};

/** Writes one audit entry, in the same transaction as the change it records. */
export async function writeAudit(req: PayloadRequest, { action, collection, doc, titleField, changes }: Entry) {
  const user = req.user as { id: number; email?: string; collection?: string } | null;
  const recordTitle = titleField && typeof doc[titleField] === "string" ? (doc[titleField] as string) : undefined;
  const label = {
    published: "Published",
    unpublished: "Unpublished",
    takenDown: "Took down",
    restored: "Restored",
    deleted: "Deleted",
    accessChanged: "Changed access of",
  }[action];
  await req.payload.create({
    collection: "audit-log",
    data: {
      action,
      summary: `${label} ${collection} ${recordTitle ?? `#${doc.id}`}`,
      collection,
      recordId: String(doc.id),
      recordTitle,
      person: user?.collection === "users" ? user.id : undefined,
      personEmail: user?.email,
      viaAssistant: Boolean(req.context.viaAssistant),
      changes,
    },
    req,
    // Nobody may write the log through the API; this hook is the system writing it.
    overrideAccess: true,
  });
}

/** After-delete hook: records every delete. */
export const auditDelete =
  (titleField?: string): CollectionAfterDeleteHook =>
  async ({ collection, doc, req }) => {
    await writeAudit(req, { action: "deleted", collection: collection.slug, doc, titleField });
    return doc;
  };

/**
 * Before- and after-change hooks for collections with drafts: records publish and unpublish.
 * Reads the stored record itself, because saving a draft of a published record leaves it published.
 */
export function auditPublishing(titleField?: string) {
  const key = (slug: string, id: unknown) => `auditWasPublished:${slug}:${id}`;
  const storedStatus = async (req: PayloadRequest, slug: CollectionSlug, id: unknown) => {
    const row = (await req.payload.db.findOne({
      collection: slug,
      where: { id: { equals: id } },
      req,
    })) as { _status?: string } | null;
    return row?._status;
  };
  const beforeChange: CollectionBeforeChangeHook = async ({ collection, operation, originalDoc, req, data }) => {
    if (operation === "update" && originalDoc?.id !== undefined) {
      req.context[key(collection.slug, originalDoc.id)] = (await storedStatus(req, collection.slug, originalDoc.id)) === "published";
    }
    return data;
  };
  const afterChange: CollectionAfterChangeHook = async ({ collection, doc, operation, req }) => {
    const was = operation === "update" ? Boolean(req.context[key(collection.slug, doc.id)]) : false;
    const now = (await storedStatus(req, collection.slug, doc.id)) === "published";
    if (was !== now) {
      await writeAudit(req, { action: now ? "published" : "unpublished", collection: collection.slug, doc, titleField });
    }
    return doc;
  };
  return { beforeChange: [beforeChange], afterChange: [afterChange] };
}
