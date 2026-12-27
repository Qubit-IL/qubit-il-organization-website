import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import type { Payload } from "payload";
import { actAs, type ActingAs } from "@/payload/access/act-as";
import type { Company, Job, User } from "@/payload-types";
import { aboutToRichText } from "@/payload/seed/events";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

let payload: Payload;
let admin: User;
let rep: User;
let as: ActingAs;
let mine: Company;
let other: Company;
let logo: number;

const png = () => sharp({ create: { width: 40, height: 20, channels: 4, background: "#ffffff00" } }).png().toBuffer();
const job = (title: string, company: number, extra: Partial<Job> = {}) => ({
  title,
  company,
  description: aboutToRichText(["What the work is."]) as Job["description"],
  type: "full-time" as const,
  state: "open" as const,
  applyEmail: "jobs@example.com",
  ...extra,
});
const makeCompany = (name: string, extra: Partial<Company> = {}) =>
  payload.create({ collection: "companies", data: { name, logo, kind: "business", order: 1, _status: "published", ...extra } as never });
const acting = async (person: User) => actAs(payload, await load(payload, person));

beforeAll(async () => {
  payload = await getTestPayload();
  admin = await createPerson(payload);
  const data = await png();
  logo = (await payload.create({ collection: "media", data: {}, file: { data, name: "rep.png", mimetype: "image/png", size: data.length } })).id;
  mine = await makeCompany("Linked Co", { tags: ["hardware"] });
  other = await makeCompany("Unlinked Co");
  rep = await createPerson(payload, { roles: ["companyRep"], companies: [mine.id] });
  as = await acting(rep);
});

describe("a Company Rep's Jobs", () => {
  it("creates, edits and closes Jobs of linked Companies, live at once", async () => {
    const { id, state } = await as.create({ collection: "jobs", data: job("Mine", mine.id) });
    expect(state).toBe("open");
    expect((await as.update({ collection: "jobs", id, data: { location: "Haifa" } })).location).toBe("Haifa");
    expect((await as.update({ collection: "jobs", id, data: { state: "closed" } })).state).toBe("closed");
    // Closed Jobs stay in their list, so they can be reopened.
    expect((await as.find({ collection: "jobs" })).docs.map((d) => d.title)).toContain("Mine");
    await expect(as.delete({ collection: "jobs", id })).rejects.toThrow();
    await payload.delete({ collection: "jobs", id });
  });

  it("can't touch other Companies' Jobs, post for them, or move a Job to them", async () => {
    const theirs = await payload.create({ collection: "jobs", data: job("Theirs", other.id, { state: "closed" }) });
    const own = await payload.create({ collection: "jobs", data: job("Own", mine.id) });
    await expect(as.update({ collection: "jobs", id: theirs.id, data: { title: "Nope" } })).rejects.toThrow();
    await expect(as.update({ collection: "jobs", id: theirs.id, data: { company: mine.id } })).rejects.toThrow();
    await expect(as.create({ collection: "jobs", data: job("Nope", other.id) })).rejects.toThrow(/linked to your account/);
    await expect(as.update({ collection: "jobs", id: own.id, data: { company: other.id } })).rejects.toThrow(/linked to your account/);
    expect((await as.find({ collection: "jobs" })).docs.map((d) => d.title)).not.toContain("Theirs");
    for (const { id } of [theirs, own]) await payload.delete({ collection: "jobs", id });
  });

  it("can't edit, reopen or restore a Taken down Job", async () => {
    const { id } = await payload.create({ collection: "jobs", data: job("Down", mine.id) });
    await payload.update({ collection: "jobs", id, data: { state: "taken-down" } });
    await expect(as.update({ collection: "jobs", id, data: { state: "open" } })).rejects.toThrow(/Only an Editor/);
    await expect(as.update({ collection: "jobs", id, data: { title: "Renamed" } })).rejects.toThrow(/Only an Editor/);

    const versions = await payload.findVersions({ collection: "jobs", where: { "version.state": { equals: "open" }, parent: { equals: id } } });
    expect(versions.docs.length).toBeGreaterThan(0);
    const user = await load(payload, rep);
    await expect(payload.restoreVersion({ collection: "jobs", id: versions.docs[0].id, user, overrideAccess: false })).rejects.toThrow(/Only an Editor/);
    await expect(as.findVersions({ collection: "jobs" })).rejects.toThrow();
    expect((await payload.findByID({ collection: "jobs", id })).state).toBe("taken-down");
    await payload.delete({ collection: "jobs", id });
  });
});

describe("a Company Rep's Companies", () => {
  it("edits only the logo, website, description and tags", async () => {
    const saved = await as.update({
      collection: "companies",
      id: mine.id,
      data: {
        website: "https://linked.example",
        description: "What we do.",
        tags: ["software"],
        name: "Renamed",
        kind: "academia",
        member: true,
        partner: true,
        startupTier: "emerging-startup",
        order: 99,
      },
    });
    expect(saved).toMatchObject({ website: "https://linked.example", description: "What we do.", tags: ["software"], _status: "published" });
    const stored = await payload.findByID({ collection: "companies", id: mine.id, depth: 0 });
    expect(stored).toMatchObject({ name: "Linked Co", kind: "business", member: false, partner: false, order: 1, website: "https://linked.example" });
    expect(stored.startupTier ?? null).toBeNull();
  });

  it("can't edit, create, delete or unpublish beyond that", async () => {
    await expect(as.update({ collection: "companies", id: other.id, data: { website: "https://no.example" } })).rejects.toThrow();
    await expect(as.create({ collection: "companies", data: { name: "New", logo, kind: "business", order: 1 } })).rejects.toThrow();
    await expect(as.delete({ collection: "companies", id: mine.id })).rejects.toThrow();
    await expect(as.update({ collection: "companies", id: mine.id, data: { _status: "draft" } })).rejects.toThrow(/unpublish/);
    await expect(as.update({ collection: "companies", id: mine.id, data: { website: "https://d.example" }, draft: true })).rejects.toThrow(/go live at once|unpublish/);
    expect((await payload.findByID({ collection: "companies", id: mine.id }))._status).toBe("published");
  });

  it("can't publish a Company that staff keep as a Draft, restore a version, or publish an Editor's pending changes", async () => {
    const hidden = await makeCompany("Hidden Co", { _status: "draft" });
    const pending = await makeCompany("Pending Co");
    await payload.update({ collection: "companies", id: pending.id, data: { name: "Pending Co, renamed", _status: "draft" }, draft: true });
    const both = await acting(await createPerson(payload, { roles: ["companyRep"], companies: [hidden.id, pending.id] }));
    await expect(both.update({ collection: "companies", id: hidden.id, data: { _status: "published" } })).rejects.toThrow(/isn't published yet/);
    await expect(both.update({ collection: "companies", id: pending.id, data: { website: "https://p.example", _status: "published" } })).rejects.toThrow(/unpublished changes/);
    expect((await payload.findByID({ collection: "companies", id: pending.id })).name).toBe("Pending Co");

    const { docs } = await payload.findVersions({ collection: "companies", where: { parent: { equals: mine.id } } });
    const user = await load(payload, rep);
    await expect(payload.restoreVersion({ collection: "companies", id: docs.at(-1)!.id, user, overrideAccess: false })).rejects.toThrow(/earlier version/);
    for (const { id } of [hidden, pending]) await payload.delete({ collection: "companies", id });
  });

  it("uploads logos, but not SVG, and can't change or delete images", async () => {
    const data = await png();
    const uploaded = await as.create({ collection: "media", data: {}, file: { data, name: "new.png", mimetype: "image/png", size: data.length } });
    await as.update({ collection: "companies", id: mine.id, data: { logo: uploaded.id } });
    const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>');
    await expect(
      as.create({ collection: "media", data: {}, file: { data: svg, name: "x.svg", mimetype: "image/svg+xml", size: svg.length } }),
    ).rejects.toThrow(/SVG/);
    await expect(as.update({ collection: "media", id: logo, data: { alt: "Nope" } })).rejects.toThrow();
    await expect(as.delete({ collection: "media", id: logo })).rejects.toThrow();
  });
});

describe("Company links", () => {
  it("are changed by the Admin only, and recorded in the audit log", async () => {
    await as.update({ collection: "users", id: rep.id, data: { companies: [mine.id, other.id] } });
    const stored = async () => (await payload.findByID({ collection: "users", id: rep.id, depth: 0 })).companies;
    expect(await stored()).toEqual([mine.id]);
    const editor = await acting(await createPerson(payload, { roles: ["editor"] }));
    await expect(editor.update({ collection: "users", id: rep.id, data: { companies: [] } })).rejects.toThrow();

    await (await acting(admin)).update({ collection: "users", id: rep.id, data: { companies: [mine.id, other.id] } });
    expect(await stored()).toEqual([mine.id, other.id]);
    const { docs } = await payload.find({ collection: "audit-log", where: { action: { equals: "accessChanged" }, recordTitle: { equals: rep.email } }, sort: "-id" });
    expect(docs[0].changes).toEqual({ before: { companies: [mine.id] }, after: { companies: [mine.id, other.id] } });
  });

  it("once removed, leave the Company's Jobs live for Editors to change", async () => {
    const leaver = await createPerson(payload, { roles: ["companyRep"], companies: [mine.id] });
    const { id } = await (await acting(leaver)).create({ collection: "jobs", data: job("Left behind", mine.id) });
    await payload.update({ collection: "users", id: leaver.id, data: { companies: [] } });
    const after = await acting(leaver);
    await expect(after.update({ collection: "jobs", id, data: { title: "Nope" } })).rejects.toThrow();
    await expect(after.create({ collection: "jobs", data: job("Nope", mine.id) })).rejects.toThrow();
    const data = await png();
    await expect(after.create({ collection: "media", data: {}, file: { data, name: "n.png", mimetype: "image/png", size: data.length } })).rejects.toThrow();
    expect((await payload.findByID({ collection: "jobs", id })).state).toBe("open");
    const editor = await acting(await createPerson(payload, { roles: ["editor"] }));
    expect((await editor.update({ collection: "jobs", id, data: { state: "closed" } })).state).toBe("closed");
  });
});
