import type { Where } from "payload";
import { adminOpenTo } from "./allowlist";
import { type Action, ownAccount, permissions, reachFields, roles, type RoleId } from "./permissions";

/** What `can()` needs of a person: their account as loaded fresh from the database on this request. */
export type Person = {
  id: number | string;
  /** Checked against `ADMIN_ALLOWED_EMAILS` (see `allowlist.ts`) while /admin is closed to most people. */
  email?: string | null;
  roles?: readonly string[] | null;
  permissions?: readonly string[] | null;
  /** Ids (or loaded records) of the Companies a Company Rep is linked to. */
  companies?: readonly (number | string | { id: number | string })[] | null;
  turnedOff?: boolean | null;
  /** Whether the person has set up an authenticator app (payload-totp's `hasTotp`, read with their account). */
  hasTotp?: boolean | null;
  /** How this request logged in: `totp` once a code was entered this session (set by Payload on `req.user`). */
  _strategy?: string;
};

/**
 * Whether the person must log in with a code from an authenticator app: one of their Roles asks for it, or
 * they hold a direct Permission beyond their own account (power given outside a Role is protected the same).
 */
export function needsMfa(person: Person): boolean {
  if ((person.roles ?? []).some((role) => roles[role as RoleId]?.mfa)) return true;
  return (person.permissions ?? []).some((p) => p in permissions && !(ownAccount as readonly string[]).includes(p));
}

/**
 * Marks a person a queued task acts as, such as a scheduled publish (`src/payload/jobs/scheduled-publish.ts`).
 * Only that code sets it: Payload sets `_strategy` from the login method, and no login method has this name.
 */
export const SCHEDULED_TASK_STRATEGY = "scheduled-task";

/**
 * What the person still owes before they can act on this login: `setup` (their Role needs an authenticator
 * app and they have none yet), `code` (they set one up but haven't entered a code this session), or nothing.
 * API keys skip codes, as payload-totp does. So does a task the person queued, because they entered their
 * code to queue it.
 */
export function owedCode(person: Person): "setup" | "code" | null {
  if (person._strategy === "totp" || person._strategy === "api-key" || person._strategy === SCHEDULED_TASK_STRATEGY) return null;
  if (person.hasTotp) return "code";
  return needsMfa(person) ? "setup" : null;
}

/** All a person can do while they owe a code: read their own account, which the setup and code screens need. */
const whileOwingCode: readonly string[] = ["users.read:own"];

type Rec = Record<string, unknown>;

/** The reaches this person has for one action, from their Roles and their direct Permissions. */
function reachesFor(person: Person, action: Action): string[] {
  const owes = owedCode(person) !== null;
  const held = new Set<string>(owes ? whileOwingCode : (person.permissions ?? []));
  for (const role of owes ? [] : (person.roles ?? [])) {
    for (const p of roles[role as RoleId]?.permissions ?? []) held.add(p);
  }
  const prefix = `${action}:`;
  // Only Permissions defined in code count: a stale value left in the database grants nothing.
  return (
    [...held]
      .filter((p) => p.startsWith(prefix) && p in permissions)
      .map((p) => p.slice(prefix.length))
      // With no linked Companies, this reach covers nothing.
      .filter((reach) => reach !== "linkedCompanies" || linkedIds(person).length > 0)
  );
}

/** The id of a relationship's value, whether it holds the id or the loaded record. */
export function idOf(value: unknown): unknown {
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

/** An account that may act at all: not turned off, and allowed while /admin is closed (`allowlist.ts`). */
function active(person: Person | null | undefined): person is Person {
  return Boolean(person && !person.turnedOff && adminOpenTo(person.email));
}

/**
 * The one permission check. Every access function and save hook asks this, never a Role directly.
 *
 * - With a record: whether the person may take this action on it.
 * - Without one: `true` (every record), `false` (none), or a query limiting which records they reach,
 *   which Payload applies to lists so people see only what they may touch.
 *
 * Nobody (no person, a turned-off account, or an account left off `ADMIN_ALLOWED_EMAILS`) can do anything. Someone who owes a code from their
 * authenticator app (see `owedCode`) can only read their own account until they enter it.
 */
export function can(person: Person | null | undefined, action: Action, record: Rec): boolean;
export function can(person: Person | null | undefined, action: Action): boolean | Where;
export function can(person: Person | null | undefined, action: Action, record?: Rec): boolean | Where {
  if (!active(person)) return false;
  const reaches = reachesFor(person, action);
  if (reaches.includes("all")) return true;
  if (reaches.length === 0) return false;
  const collection = action.slice(0, action.indexOf("."));
  if (record) return reaches.some((reach) => reachCovers(person, collection, reach, record));
  const queries = reaches.map((reach) => reachQuery(person, collection, reach));
  return queries.length === 1 ? queries[0] : { or: queries };
}

/**
 * Whether a person may open `/admin` at all: an active account holding some Role or direct Permission.
 * Owing a code doesn't matter here: the setup and code screens live inside `/admin`.
 */
export function canUseAdmin(person: Person | null | undefined): boolean {
  return Boolean(active(person) && ((person.roles?.length ?? 0) > 0 || (person.permissions?.length ?? 0) > 0));
}
