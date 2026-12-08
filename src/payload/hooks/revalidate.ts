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
  const afterChange: CollectionAfterChangeHook = ({ doc, context }) => {
    revalidate(context);
    return doc;
  };
  const afterDelete: CollectionAfterDeleteHook = ({ doc, context }) => {
    revalidate(context);
    return doc;
  };
  return { afterChange: [afterChange], afterDelete: [afterDelete] };
}
