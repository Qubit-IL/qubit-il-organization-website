import type { Where } from "payload";
import { type Action, permissions, reachFields, roles, type RoleId } from "./permissions";

/** What `can()` needs of a person: their account as loaded fresh from the database on this request. */
export type Person = {
  id: number | string;
  roles?: readonly string[] | null;
  permissions?: readonly string[] | null;
  /** Ids (or loaded records) of the Companies a Company Rep is linked to. Arrives with the Companies ticket. */
  companies?: readonly (number | string | { id: number | string })[] | null;
  turnedOff?: boolean | null;
};

type Rec = Record<string, unknown>;

/** The reaches this person has for one action, from their Roles and their direct Permissions. */
function reachesFor(person: Person, action: Action): string[] {
  const held = new Set<string>(person.permissions ?? []);
  for (const role of person.roles ?? []) {
    for (const p of roles[role as RoleId]?.permissions ?? []) held.add(p);
  }
  const prefix = `${action}:`;
  // Only Permissions defined in code count: a stale value left in the database grants nothing.
  return [...held].filter((p) => p.startsWith(prefix) && p in permissions).map((p) => p.slice(prefix.length));
}

function idOf(value: unknown): unknown {
  return value && typeof value === "object" && "id" in value ? (value as { id: unknown }).id : value;
}

function valueAt(record: Rec, path: string): unknown {
  return path.split(".").reduce<unknown>((v, key) => (v && typeof v === "object" ? (v as Rec)[key] : undefined), record);
}

function fieldFor(collection: string, kind: "own" | "linkedCompanies" | "program"): string {
  const field = reachFields[collection]?.[kind];
  if (!field) throw new Error(`No "${kind}" reach field is defined for ${collection} in permissions.ts`);
  return field;
}

const linkedIds = (person: Person) => (person.companies ?? []).map(idOf);

/** The records one reach covers, as a query. */
function reachQuery(person: Person, collection: string, reach: string): Where {
  if (reach === "own") return { [fieldFor(collection, "own")]: { equals: person.id } };
  if (reach === "linkedCompanies") return { [fieldFor(collection, "linkedCompanies")]: { in: linkedIds(person) } };
  if (reach.startsWith("program:")) return { [fieldFor(collection, "program")]: { equals: reach.slice(8) } };
  throw new Error(`Unknown reach "${reach}"`);
}

/** Whether one reach covers this record. */
function reachCovers(person: Person, collection: string, reach: string, record: Rec): boolean {
  if (reach === "own") return String(idOf(valueAt(record, fieldFor(collection, "own")))) === String(person.id);
  if (reach === "linkedCompanies") {
    const company = idOf(valueAt(record, fieldFor(collection, "linkedCompanies")));
    return linkedIds(person).some((id) => String(id) === String(company));
  }
  if (reach.startsWith("program:")) return valueAt(record, fieldFor(collection, "program")) === reach.slice(8);
  throw new Error(`Unknown reach "${reach}"`);
}

/**
 * The one permission check. Every access function and save hook asks this, never a Role directly.
 *
 * - With a record: whether the person may take this action on it.
 * - Without one: `true` (every record), `false` (none), or a query limiting which records they reach,
 *   which Payload applies to lists so people see only what they may touch.
 *
 * Nobody (no person, or a turned-off account) can do anything.
 */
export function can(person: Person | null | undefined, action: Action, record: Rec): boolean;
export function can(person: Person | null | undefined, action: Action): boolean | Where;
export function can(person: Person | null | undefined, action: Action, record?: Rec): boolean | Where {
  if (!person || person.turnedOff) return false;
  const reaches = reachesFor(person, action);
  if (reaches.includes("all")) return true;
  if (reaches.length === 0) return false;
  const collection = action.slice(0, action.indexOf("."));
  if (record) return reaches.some((reach) => reachCovers(person, collection, reach, record));
  const queries = reaches.map((reach) => reachQuery(person, collection, reach));
  return queries.length === 1 ? queries[0] : { or: queries };
}

/** Whether a person may open `/admin` at all: an active account holding some Role or direct Permission. */
export function canUseAdmin(person: Person | null | undefined): boolean {
  return Boolean(person && !person.turnedOff && ((person.roles?.length ?? 0) > 0 || (person.permissions?.length ?? 0) > 0));
}
