import type { Payload } from "payload";
import type { ActingUser } from "@/payload/access/act-as";
import type { User } from "@/payload-types";

export const PASSWORD = "correct horse battery staple";

let n = 0;

/** Creates an account with these Roles and direct Permissions, as the system (no access checks). */
export async function createPerson(
  payload: Payload,
  access: { roles?: User["roles"]; permissions?: User["permissions"] } = {},
): Promise<User> {
  n += 1;
  return payload.create({
    collection: "users",
    data: { email: `person${n}-${Date.now()}@example.com`, password: PASSWORD, ...access },
  });
}

/** The account as Payload loads it on a request: fresh from the database. */
export async function load(payload: Payload, person: { id: number }): Promise<ActingUser> {
  const user = await payload.findByID({ collection: "users", id: person.id });
  return { ...user, collection: "users" } as ActingUser;
}

/** Logs in and returns the login token, as the browser's cookie would carry it. */
export async function logIn(payload: Payload, person: { email: string }): Promise<string> {
  const { token } = await payload.login({ collection: "users", data: { email: person.email, password: PASSWORD } });
  return token!;
}

/** Who Payload says is making a request that carries this token: what every request does first. */
export async function whoIs(payload: Payload, token: string) {
  const { user } = await payload.auth({ headers: new Headers({ Authorization: `JWT ${token}` }) });
  return user as ActingUser | null;
}
