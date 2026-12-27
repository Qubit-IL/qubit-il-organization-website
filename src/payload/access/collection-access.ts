import { APIError, type Access, type CollectionBeforeChangeHook, type FieldAccess, type Where } from "payload";
import { can, type Person } from "./can";
import type { Action } from "./permissions";

const personOf = (user: unknown) => user as Person | null;

/** A Payload access function that asks `can()`; lists are limited to what the person reaches. */
export const allow =
  (action: Action): Access =>
  ({ req }) =>
    can(personOf(req.user), action);

/** Read access for content Visitors see once published: everyone gets published records, plus what `can()` allows. */
export const allowOrPublished =
  (action: Action): Access =>
  ({ req }) => {
    const result = can(personOf(req.user), action);
    if (result === true) return true;
    const published: Where = { _status: { equals: "published" } };
    return result === false ? published : { or: [published, result] };
  };

/** Field access: only people for whom `can()` is plainly true (every record) may set the field. */
export const allowField =
  (action: Action): FieldAccess =>
  ({ req }) =>
    can(personOf(req.user), action) === true;

/** For actions on the whole collection, such as reading version history: only people who reach every record. */
export const allowAllOnly =
  (action: Action): Access =>
  ({ req }) =>
    can(personOf(req.user), action) === true;

/** For `admin.hidden`: hide a collection from the /admin menu of people who can't use any of it. */
export const hiddenUnless = (action: Action) => ({ user }: { user: unknown }) => can(personOf(user), action) === false;

/** For `admin.baseFilter`: list only the records the person can act on, not everything Visitors may read. */
export const listOnlyReachable =
  (action: Action) =>
  ({ req }: { req: { user?: unknown } }): Where | null => {
    const result = can(personOf(req.user), action);
    return typeof result === "object" ? result : null;
  };

/**
 * Before-change hook: the record as it will be saved must be within the person's reach. Access functions check
 * only the stored record (and on create, none), so without this a Company Rep could give a Job to another Company.
 * Code acting for nobody (seeds, queued tasks) isn't checked.
 */
export const guardReach =
  (collection: "jobs", message: string): CollectionBeforeChangeHook =>
  ({ data, operation, originalDoc, req }) => {
    if (req.user && !can(personOf(req.user), `${collection}.${operation}`, { ...originalDoc, ...data })) {
      throw new APIError(message, 403, null, true);
    }
    return data;
  };
