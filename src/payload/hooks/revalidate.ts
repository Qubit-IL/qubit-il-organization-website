import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, RequestContext } from "payload";

/** Pass in `context` to skip revalidation, for code that runs outside Next.js (the seed script). */
export const SKIP_REVALIDATE: RequestContext = { disableRevalidate: true };

/**
 * After-change and after-delete hooks that mark cached reads with these tags stale, so the pages
 * showing the record rebuild on their next visit. `expire: 0` makes that visit wait for fresh data
 * rather than get the old page once more, so an edit in /admin shows on the next reload.
 */
export function revalidateOnChange(...tags: string[]) {
  const revalidate = (context: RequestContext) => {
    if (context.disableRevalidate) return;
    for (const tag of tags) revalidateTag(tag, { expire: 0 });
  };
  const afterChange: CollectionAfterChangeHook = ({ doc, operation, context }) => {
    // A new draft can't be on any public page. Skipping it matters: /admin's create screen saves a new draft while
    // it renders (for collections with autosave), and Next refuses revalidation during a render. Updates always
    // revalidate, because a draft save's previous record may itself be a draft even while a published one exists.
    if (operation === "create" && (doc as { _status?: string })._status === "draft") return doc;
    revalidate(context);
    return doc;
  };
  const afterDelete: CollectionAfterDeleteHook = ({ doc, context }) => {
    revalidate(context);
    return doc;
  };
  return { afterChange: [afterChange], afterDelete: [afterDelete] };
}
