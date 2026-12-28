import { createLocalReq, type Endpoint, type Payload } from "payload";
import { Secret, TOTP } from "otpauth";
import type { ActingUser } from "@/payload/access/act-as";
import type { User } from "@/payload-types";
import { cookieJar } from "./cookies";

export const PASSWORD = "correct horse battery staple";

let n = 0;

/** Creates an account with these Roles, direct Permissions and Company links, as the system (no access checks). */
export async function createPerson(
  payload: Payload,
  access: { roles?: User["roles"]; permissions?: User["permissions"]; companies?: number[] } = {},
): Promise<User> {
  n += 1;
  return payload.create({
    collection: "users",
    data: { email: `person${n}-${Date.now()}@example.com`, password: PASSWORD, ...access },
  });
}

/**
 * The account as Payload loads it on a request: fresh from the database. By default the session has
 * entered its authenticator code, as every working session of an Admin or Editor has.
 */
export async function load(
  payload: Payload,
  person: { id: number },
  { codeEntered = true }: { codeEntered?: boolean } = {},
): Promise<ActingUser> {
  const user = await payload.findByID({ collection: "users", id: person.id });
  return { ...user, collection: "users", ...(codeEntered ? { _strategy: "totp" } : {}) } as ActingUser;
}

/** Logs in and returns the login token, as the browser's cookie would carry it. */
export async function logIn(payload: Payload, person: { email: string }, password = PASSWORD): Promise<string> {
  const { token } = await payload.login({ collection: "users", data: { email: person.email, password } });
  return token!;
}

/** Who Payload says is making a request that carries this token: what every request does first. */
export async function whoIs(payload: Payload, token: string) {
  const { user } = await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }) });
  return user as ActingUser | null;
}

/** The code an authenticator app shows right now for this secret. */
export const codeFor = (secret: string) => new TOTP({ issuer: "Qubit-IL", secret: Secret.fromBase32(secret) }).generate();

/** Calls one of Payload's root endpoints (such as payload-totp's) as the person logged in with this token. */
export async function callEndpoint(payload: Payload, path: string, token: string, body: unknown) {
  const endpoint = payload.config.endpoints.find((e: Endpoint) => e.path === path && e.method === "post");
  if (!endpoint) throw new Error(`No endpoint ${path}`);
  const req = await createLocalReq({ user: (await whoIs(payload, token)) ?? undefined }, payload);
  req.json = async () => body;
  const response = await endpoint.handler(req);
  return (await response.json()) as { ok: boolean; message?: string };
}

/** Sets up an authenticator app for the person on this login, as the setup screen does. Returns its secret. */
export async function setUpAuthenticator(payload: Payload, token: string): Promise<string> {
  const secret = new Secret({ size: 20 }).base32;
  const result = await callEndpoint(payload, "/setup-totp", token, { secret, token: codeFor(secret) });
  if (!result.ok) throw new Error(`Authenticator setup failed: ${result.message}`);
  return secret;
}

/** Enters the authenticator code on this login, as the code screen does. */
export async function enterCode(payload: Payload, token: string, secret: string) {
  return callEndpoint(payload, "/verify-totp", token, { token: codeFor(secret) });
}

/**
 * A fresh browser logging in all the way: password, then (for an Admin or Editor) setting up an
 * authenticator app. The login token comes back, and the "code entered" cookie sits in the jar.
 */
export async function logInWithCode(payload: Payload, person: User): Promise<string> {
  cookieJar.clear();
  const token = await logIn(payload, person);
  await setUpAuthenticator(payload, token);
  return token;
}
