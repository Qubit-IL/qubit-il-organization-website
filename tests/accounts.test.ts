import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import type { Endpoint, Payload } from "payload";
import { createLocalReq } from "payload";
import { actAs } from "@/payload/access/act-as";
import { can, canUseAdmin, owedCode } from "@/payload/access/can";
import { setupRedirectFor } from "@/payload/admin/mfa-gate";
import { findInvite } from "@/payload/accounts/invites";
import type { User } from "@/payload-types";
import { getTestPayload } from "./helpers/payload";
import { cookieJar } from "./helpers/cookies";
import { lastEmailTo, linkIn, sentEmails } from "./helpers/mail";
import { PASSWORD, callEndpoint, createPerson, enterCode, load, logIn, setUpAuthenticator, whoIs } from "./helpers/people";

const DAY = 24 * 60 * 60 * 1000;

let payload: Payload;
let admin: User;
let editor: User;
let n = 0;

beforeAll(async () => {
  payload = await getTestPayload();
  admin = await createPerson(payload);
  editor = await createPerson(payload, { roles: ["editor"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  cookieJar.clear();
});

/** The Admin creates an account in /admin, typing nothing but the email, name and Roles. */
async function invite(roles: User["roles"] = ["author"], extra: Record<string, unknown> = {}) {
  n += 1;
  const email = `invited${n}-${Date.now()}@example.com`;
  const person = await actAs(payload, await load(payload, admin)).create({
    collection: "users",
    data: { email, name: `Invited ${n}`, roles, ...extra },
  });
  return { person, email };
}

const setPassword = (token: string, password = PASSWORD) =>
  payload.resetPassword({ collection: "users", data: { token, password }, overrideAccess: true });

/** Clicks "Send invite again" on an account, as `who`. */
async function resendInvite(id: number, who: User) {
  const endpoint = (payload.collections.users.config.endpoints as Endpoint[]).find(
    (e: Endpoint) => e.path === "/:id/invite" && e.method === "post",
  ) as Endpoint;
  const req = await createLocalReq({ user: await load(payload, who) }, payload);
  req.routeParams = { id: String(id) };
  return endpoint.handler(req);
}

describe("Invites", () => {
  it("emails a new account a link to the invite screen through Resend, and never uses a password the Admin typed", async () => {
    const { person, email } = await invite(["author"], { password: "typed by the admin" });
    const mail = lastEmailTo(email);
    expect(mail?.from).toMatch(/^"?Qubit-IL"? <noreply@mail\.qubit-il\.com>$/);
    expect(mail?.subject).toMatch(/invite/i);
    expect(mail?.html).toContain("7 days");
    const { url, token } = linkIn(mail);
    expect(url).toBe(`https://site.test/admin/invite/${token}`);

    await expect(logIn(payload, person, "typed by the admin")).rejects.toThrow();
    await setPassword(token);
    expect(await logIn(payload, person)).toBeTruthy();
  });

  it("keeps the link working for 7 days, and not after", async () => {
    const early = await invite();
    const late = await invite();
    const now = Date.now();
    vi.useFakeTimers({ toFake: ["Date"], now: now + 7 * DAY - 60_000 });
    await expect(setPassword(linkIn(lastEmailTo(early.email)).token)).resolves.toBeTruthy();
    vi.setSystemTime(now + 7 * DAY + 60_000);
    await expect(setPassword(linkIn(lastEmailTo(late.email)).token)).rejects.toThrow();
  });

  it("lets the Admin send the invite again: a fresh 7-day link, and the old one stops working", async () => {
    const { person, email } = await invite();
    const old = linkIn(lastEmailTo(email)).token;
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 8 * DAY });

    expect((await resendInvite(person.id, admin)).status).toBe(200);
    const fresh = linkIn(lastEmailTo(email)).token;
    expect(fresh).not.toBe(old);
    await expect(setPassword(old)).rejects.toThrow();
    await expect(setPassword(fresh)).resolves.toBeTruthy();
  });

  it("lets nobody but the Admin send an invite", async () => {
    const { person } = await invite();
    expect((await resendInvite(person.id, editor)).status).toBe(403);
  });

  it("won't send one to a turned-off account or the Admin's own", async () => {
    const { person } = await invite();
    await actAs(payload, await load(payload, admin)).update({ collection: "users", id: person.id, data: { turnedOff: true } });
    expect((await resendInvite(person.id, admin)).status).toBe(400);
    expect((await resendInvite(admin.id, admin)).status).toBe(400);
  });

  it("sends nothing for accounts the system creates with a password (the first account, imports, seeds)", async () => {
    const before = sentEmails.length;
    await createPerson(payload, { roles: ["author"] });
    expect(sentEmails.length).toBe(before);
  });
});

describe("The invite screen", () => {
  it("shows whose invite a link is", async () => {
    const { email } = await invite();
    const found = await findInvite(payload, linkIn(lastEmailTo(email)).token);
    expect(found).toEqual({ email, name: expect.stringMatching(/^Invited /) });
  });

  it("finds nothing for a made-up, used or run-out link", async () => {
    expect(await findInvite(payload, "not-a-real-token")).toBeNull();
    expect(await findInvite(payload, "")).toBeNull();

    const used = await invite();
    const usedToken = linkIn(lastEmailTo(used.email)).token;
    await setPassword(usedToken);
    expect(await findInvite(payload, usedToken)).toBeNull();

    const late = await invite();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 7 * DAY + 60_000 });
    expect(await findInvite(payload, linkIn(lastEmailTo(late.email)).token)).toBeNull();
  });

  it("finds nothing for a turned-off account", async () => {
    const { person, email } = await invite();
    const token = linkIn(lastEmailTo(email)).token;
    await actAs(payload, await load(payload, admin)).update({ collection: "users", id: person.id, data: { turnedOff: true } });
    expect(await findInvite(payload, token)).toBeNull();
  });
});

describe("Forgot password", () => {
  it("emails a reset link through Resend that sets a new password", async () => {
    const person = await createPerson(payload, { roles: ["author"] });
    await payload.forgotPassword({ collection: "users", data: { email: person.email } });
    const mail = lastEmailTo(person.email);
    expect(mail?.from).toMatch(/^"?Qubit-IL"? <noreply@mail\.qubit-il\.com>$/);
    const { url, token } = linkIn(mail);
    expect(url).toBe(`https://site.test/admin/reset/${token}`);

    await setPassword(token, "a brand new password");
    expect(await logIn(payload, person, "a brand new password")).toBeTruthy();
  });
});

describe("Logging in", () => {
  it("lasts 7 days", async () => {
    const token = await logIn(payload, await createPerson(payload, { roles: ["author"] }));
    const { exp, iat } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());
    expect(exp - iat).toBe(7 * 24 * 60 * 60);
  });

  it("never locks an account after wrong passwords", async () => {
    const person = await createPerson(payload, { roles: ["author"] });
    for (let i = 0; i < 8; i++) await expect(logIn(payload, person, "wrong")).rejects.toThrow();
    expect(await logIn(payload, person)).toBeTruthy();
  });

  it("has no sign-up: nobody logged out can create an account", async () => {
    await expect(
      payload.create({
        collection: "users",
        data: { email: `stranger-${Date.now()}@example.com`, password: PASSWORD },
        overrideAccess: false,
      }),
    ).rejects.toThrow();
  });
});

describe("Closing /admin to everyone but a few emails (ADMIN_ALLOWED_EMAILS)", () => {
  it("lets the listed emails log in and work as usual, whatever their case or spacing", async () => {
    const author = await createPerson(payload, { roles: ["author"] });
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", ` someone@example.com , ${author.email.toUpperCase()} `);
    const token = await logIn(payload, author);
    const me = await whoIs(payload, token);
    expect(canUseAdmin(me)).toBe(true);
    expect(can(me, "users.read")).not.toBe(false);
  });

  it("refuses everyone else's login, even with the right password", async () => {
    const author = await createPerson(payload, { roles: ["author"] });
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", "someone@example.com");
    await expect(logIn(payload, author)).rejects.toThrow(/closed for now/);
  });

  it("leaves a login made before closing, or through a reset link, unable to do anything", async () => {
    const author = await createPerson(payload, { roles: ["author"] });
    const token = await logIn(payload, author);
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", "someone@example.com");
    const me = await whoIs(payload, token);
    expect(canUseAdmin(me)).toBe(false);
    expect(can(me, "users.read")).toBe(false);
    await expect(actAs(payload, me!).find({ collection: "users" })).rejects.toThrow();
  });

  it("applies to the Admin too, so an Admin left off the list is out", async () => {
    const otherAdmin = await createPerson(payload, { roles: ["admin"] });
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", "someone@example.com");
    expect(canUseAdmin(await load(payload, otherAdmin))).toBe(false);
    await expect(logIn(payload, otherAdmin)).rejects.toThrow(/closed for now/);
  });

  it("is open to every account when the list is unset or empty", async () => {
    const author = await createPerson(payload, { roles: ["author"] });
    vi.stubEnv("ADMIN_ALLOWED_EMAILS", " , ");
    expect(canUseAdmin(await whoIs(payload, await logIn(payload, author)))).toBe(true);
  });
});

describe("Authenticator codes", () => {
  it("send someone without an app to set one up from any /admin page but logging out or resetting a password", () => {
    expect(setupRedirectFor("/admin/collections/users", "/admin")).toBe("/admin/setup-totp?back=%2Fadmin%2Fcollections%2Fusers");
    expect(setupRedirectFor("/admin", "/admin")).toBe("/admin/setup-totp?back=%2Fadmin");
    for (const open of ["/admin/setup-totp", "/admin/logout", "/admin/login", "/admin/forgot", "/admin/reset/abc", "/admin/verify-totp/"]) {
      expect(setupRedirectFor(open, "/admin")).toBeNull();
    }
  });

  it("make an Admin or Editor set up an app before they can do anything but see their own account", async () => {
    for (const roles of [["admin"], ["editor"]] as User["roles"][]) {
      const person = await createPerson(payload, { roles });
      const user = (await whoIs(payload, await logIn(payload, person)))!;
      expect(owedCode(user)).toBe("setup");
      const as = actAs(payload, user);
      await expect(as.create({ collection: "team-members", data: { name: "x", group: "team", order: 0 }, draft: true })).rejects.toThrow();
      await expect(as.update({ collection: "users", id: person.id, data: { name: "Changed" } })).rejects.toThrow();
      expect((await as.find({ collection: "users" })).docs.map((d) => d.id)).toEqual([person.id]);
    }
  });

  it("let them in once the app is set up, and ask for a code again on the next login", async () => {
    const person = await createPerson(payload, { roles: ["editor"] });
    const first = await logIn(payload, person);
    const secret = await setUpAuthenticator(payload, first);
    expect(owedCode((await whoIs(payload, first))!)).toBeNull();
    await actAs(payload, (await whoIs(payload, first))!).update({ collection: "users", id: person.id, data: { name: "Set up" } });

    cookieJar.clear(); // another browser
    const second = await logIn(payload, person);
    expect(owedCode((await whoIs(payload, second))!)).toBe("code");
    await expect(
      actAs(payload, (await whoIs(payload, second))!).update({ collection: "users", id: person.id, data: { name: "No code" } }),
    ).rejects.toThrow();

    expect((await callEndpoint(payload, "/verify-totp", second, { token: "000000" })).ok).toBe(false);
    expect((await enterCode(payload, second, secret)).ok).toBe(true);
    expect(owedCode((await whoIs(payload, second))!)).toBeNull();
  });

  it("are never asked of Authors or Company Reps", async () => {
    for (const roles of [["author"], ["companyRep"]] as User["roles"][]) {
      const person = await createPerson(payload, { roles });
      const user = (await whoIs(payload, await logIn(payload, person)))!;
      expect(owedCode(user)).toBeNull();
      await actAs(payload, user).update({ collection: "users", id: person.id, data: { name: "Just a password" } });
    }
  });
});

