import type { Access, FieldAccess, Where } from "payload";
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

/** For `admin.hidden`: hide a collection from the /admin menu of people who can't use it. */
export const hiddenUnless = (action: Action) => ({ user }: { user: unknown }) => can(personOf(user), action) !== true;
