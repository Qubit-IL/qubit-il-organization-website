import { describe, expect, it } from "vitest";
import { can, canUseAdmin, owedCode } from "@/payload/access/can";
import { reachFields } from "@/payload/access/permissions";

// Reaches narrower than "all" are wired up by later tickets (Articles, Company Reps, Program applications).
// Their rules are tested here on stand-in collections so those tickets only declare their fields.
Object.assign(reachFields, { "team-members": { own: "owner", linkedCompanies: "company", program: "program" } });

/** A person with these direct Permissions, on a login that has entered its authenticator code. */
const as = (permissions: string[], extra: object = {}) => ({ id: 7, permissions, _strategy: "totp", ...extra });
/** A person with these Roles, on a login that has entered its authenticator code. */
const withRoles = (roles: string[], extra: object = {}) => ({ id: 1, roles, _strategy: "totp", ...extra });

describe("can()", () => {
  it("gives a Role's Permissions to everyone holding it, and several Roles add up", () => {
    expect(can(withRoles(["editor"]), "team-members.update")).toBe(true);
    expect(can(withRoles(["author"]), "team-members.update")).toBe(false);
    expect(can(withRoles(["author", "editor"]), "team-members.update")).toBe(true);
    expect(can(withRoles(["admin"]), "audit-log.read")).toBe(true);
    expect(can(withRoles(["editor"]), "audit-log.read")).toBe(false);
  });

  it("adds direct Permissions on top of Roles", () => {
    expect(can(withRoles(["author"], { permissions: ["audit-log.read:all"] }), "audit-log.read")).toBe(true);
  });

  it("refuses nobody, a turned-off account, and Permissions that no longer exist in code", () => {
    expect(can(null, "team-members.read")).toBe(false);
    expect(can(withRoles(["admin"], { turnedOff: true }), "team-members.read")).toBe(false);
    expect(can({ id: 1, roles: ["retired-role"], permissions: ["team-members.read:everything"] }, "team-members.read")).toBe(false);
  });

  it("lets someone who owes an authenticator code only read their own account", () => {
    const local = { id: 1, roles: ["admin"], _strategy: "local-jwt" };
    expect(owedCode(local)).toBe("setup");
    expect(owedCode({ ...local, hasTotp: true })).toBe("code");
    expect(can(local, "audit-log.read")).toBe(false);
    expect(can(local, "users.update")).toBe(false);
    expect(can(local, "users.read")).toEqual({ id: { equals: 1 } });
    expect(canUseAdmin(local)).toBe(true);
    // Roles that don't need a code, unless the person set an app up anyway; API keys never enter codes.
    expect(owedCode({ id: 1, roles: ["author", "companyRep"] })).toBeNull();
    expect(owedCode({ id: 1, roles: ["author"], hasTotp: true })).toBe("code");
    expect(owedCode({ ...local, _strategy: "api-key" })).toBeNull();
    // A direct Permission beyond one's own account needs a code too, whatever the Roles.
    expect(owedCode({ id: 1, roles: ["author"], permissions: ["users.manageAccess:all"] })).toBe("setup");
    expect(owedCode({ id: 1, roles: ["author"], permissions: ["users.read:own"] })).toBeNull();
    expect(owedCode({ id: 1, roles: ["author"], permissions: ["retired.permission:all"] })).toBeNull();
  });

  it("ignores a reach that isn't defined in code", () => {
    // Runs before the next test defines it: only Permissions listed in code grant anything.
    expect(can(as(["team-members.update:own"]), "team-members.update")).toBe(false);
  });

  it("limits own records, linked Companies and one program, as queries and on records", async () => {
    const { permissions } = await import("@/payload/access/permissions");
    Object.assign(permissions, {
      "team-members.update:own": "own",
      "team-members.update:linkedCompanies": "linked",
      "team-members.read:program:leap": "leap",
    });

    const owner = as(["team-members.update:own"]);
    expect(can(owner, "team-members.update")).toEqual({ owner: { equals: 7 } });
    expect(can(owner, "team-members.update", { owner: 7 })).toBe(true);
    expect(can(owner, "team-members.update", { owner: { id: 7 } })).toBe(true);
    expect(can(owner, "team-members.update", { owner: 8 })).toBe(false);

    const rep = as(["team-members.update:linkedCompanies"], { companies: [3, { id: 4 }] });
    expect(can(rep, "team-members.update")).toEqual({ company: { in: [3, 4] } });
    expect(can(rep, "team-members.update", { company: { id: 4 } })).toBe(true);
    expect(can(rep, "team-members.update", { company: 5 })).toBe(false);

    const both = as(["team-members.update:own", "team-members.update:linkedCompanies"], { companies: [3] });
    expect(can(both, "team-members.update")).toEqual({ or: [{ owner: { equals: 7 } }, { company: { in: [3] } }] });

    const leap = as(["team-members.read:program:leap"]);
    expect(can(leap, "team-members.read")).toEqual({ program: { equals: "leap" } });
    expect(can(leap, "team-members.read", { program: "leap" })).toBe(true);
    expect(can(leap, "team-members.read", { program: "fellows" })).toBe(false);
  });

  it("lets into /admin only active accounts with some Role or Permission", () => {
    expect(canUseAdmin({ id: 1, roles: ["author"] })).toBe(true);
    expect(canUseAdmin({ id: 1, permissions: ["audit-log.read:all"] })).toBe(true);
    expect(canUseAdmin({ id: 1, roles: [] })).toBe(false);
    expect(canUseAdmin({ id: 1, roles: ["admin"], turnedOff: true })).toBe(false);
  });
});
