import type { Payload } from "payload";

const methods = [
  "find",
  "findByID",
  "count",
  "create",
  "update",
  "delete",
  "duplicate",
  "findVersions",
  "findGlobal",
  "updateGlobal",
] as const;

/** The Local API, limited to what one person may do. */
export type ActingAs = Pick<Payload, (typeof methods)[number]>;

/** A person's account as Payload loaded it on this request (e.g. from `payload.auth()`). */
export type ActingUser = NonNullable<Parameters<Payload["find"]>[0]["user"]>;

/**
 * The one way server code acts on a person's behalf (server actions, custom admin views, the private-file
 * route, the Assistant's tools). Every call runs as `user` with access checks on; callers can't turn them off.
 *
 * Calling `payload.find()` and friends directly skips every access check. That's allowed only for public
 * reads of published records and for system tasks (the scheduler, the import, public form saves).
 *
 * Pass the user exactly as the request authenticated them (`req.user`, `payload.auth()`): it records how
 * they logged in, and an Admin or Editor who hasn't entered their authenticator code may do nothing else.
 *
 * `viaAssistant` marks the audit entries these calls write as made through the Assistant.
 */
export function actAs(payload: Payload, user: ActingUser, options: { viaAssistant?: boolean } = {}): ActingAs {
  const bound = {} as Record<string, unknown>;
  for (const method of methods) {
    bound[method] = (args: { context?: Record<string, unknown> }) =>
      (payload[method] as (a: unknown) => unknown)({
        ...args,
        user,
        overrideAccess: false,
        context: { ...args.context, ...(options.viaAssistant ? { viaAssistant: true } : {}) },
      });
  }
  return bound as ActingAs;
}
