import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { createLocalReq, type Payload } from "payload";
import { up as addQarakalJobs } from "@/payload/migrations/20261227_220000_qarakal_jobs";
import { jobs as oldJobs } from "@/content/jobs";
import { actAs } from "@/payload/access/act-as";
import type { Job, User } from "@/payload-types";
import { closeExpiredJobs } from "@/payload/jobs/close-jobs";
import { findOpenJobs } from "@/payload/queries/jobs";
import { seedCompanies } from "@/payload/seed/companies";
import { aboutToRichText } from "@/payload/seed/events";
import { seedJobs } from "@/payload/seed/jobs";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

let payload: Payload;
let admin: User;
let editor: User;
let author: User;
let rep: User;
let company: number;

const DAY = 86_400_000;

const job = (title: string, extra: Partial<Job> = {}) => ({
  title,
  company,
  description: aboutToRichText(["What the work is."]) as Job["description"],
  type: "full-time" as const,
  state: "open" as const,
  applyEmail: "jobs@example.com",
  ...extra,
});

async function auditEntries(action: string, recordTitle: string) {
  const { docs } = await payload.find({
    collection: "audit-log",
    where: { action: { equals: action }, recordTitle: { equals: recordTitle } },
  });
  return docs;
}

const openTitles = async () => (await findOpenJobs(payload)).map((j) => j.title);

beforeAll(async () => {
  payload = await getTestPayload();
  admin = await createPerson(payload);
  editor = await createPerson(payload, { roles: ["editor"] });
  author = await createPerson(payload, { roles: ["author"] });
  rep = await createPerson(payload, { roles: ["companyRep"] });
  await seedCompanies(payload, { publicDir: path.resolve("public") });
  company = (await payload.find({ collection: "companies", where: { name: { equals: "Quantum Source" } } })).docs[0].id;
});

describe("copying the old site's Jobs", () => {
  it("brings all eleven across, each at its Company, and creates no duplicates on a second run", async () => {
    expect(await seedJobs(payload)).toEqual({ created: 11, updated: 0, skipped: false });
    expect(await seedJobs(payload)).toEqual({ created: 0, updated: 11, skipped: false });
    expect(await seedJobs(payload, { onlyIfEmpty: true })).toMatchObject({ skipped: true });

    const { docs } = await payload.find({ collection: "jobs", limit: 0, depth: 1 });
    expect(docs).toHaveLength(11);
    for (const old of oldJobs) {
      const doc = docs.find((d) => d.legacyId === old.legacyId)!;
      expect(doc.company).toMatchObject({ name: old.company });
      expect(doc.state).toBe(old.state);
    }
  });

  it("doesn't bring them back at the next build once someone deleted them all", async () => {
    const as = actAs(payload, await load(payload, editor));
    for (const { id } of (await payload.find({ collection: "jobs", limit: 0 })).docs) await as.delete({ collection: "jobs", id });
    expect(await seedJobs(payload, { onlyIfEmpty: true })).toMatchObject({ created: 0, skipped: true });
    expect((await payload.count({ collection: "jobs" })).totalDocs).toBe(0);
  });

  it("adds Qarakal's newer Jobs once to a board copied before them", async () => {
    const newer = ["qarakal-quantum-device-engineer", "qarakal-quantum-noise-researcher"];
    await payload.delete({ collection: "jobs", where: { legacyId: { in: newer } } });
    const migrate = async () =>
      addQarakalJobs({ db: (payload.db as unknown as { drizzle: never }).drizzle, payload, req: await createLocalReq({}, payload) });

    await migrate();
    await migrate();

    const { docs } = await payload.find({ collection: "jobs", where: { legacyId: { in: newer } }, depth: 1 });
    expect(docs.map((d) => d.title).sort()).toEqual(["Quantum Device Engineer", "Quantum Noise Researcher"]);
    for (const doc of docs) expect(doc).toMatchObject({ company: { name: "Qarakal" }, state: "open" });
    await payload.delete({ collection: "jobs", where: { legacyId: { in: newer } } });
  });
});

describe("who may do what with a Job", () => {
  it("lets Editors and the Admin create, edit, close, take down, restore and delete", async () => {
    for (const person of [admin, editor]) {
      const as = actAs(payload, await load(payload, person));
      const title = `By ${person.email}`;
      const { id } = await as.create({ collection: "jobs", data: job(title) });
      const set = (data: Partial<Job>) => as.update({ collection: "jobs", id, data });

      expect((await set({ location: "Haifa" })).location).toBe("Haifa");
      expect((await set({ state: "closed" })).state).toBe("closed");
      expect((await set({ state: "taken-down" })).state).toBe("taken-down");
      expect((await set({ state: "open" })).state).toBe("open");

      const [down] = await auditEntries("takenDown", title);
      expect(down).toMatchObject({ collection: "jobs", recordId: String(id), personEmail: person.email });
      expect(await auditEntries("restored", title)).toHaveLength(1);
      await as.delete({ collection: "jobs", id });
    }
  });

  it("refuses Authors and Company Reps every change, and shows them only Open Jobs", async () => {
    const open = await payload.create({ collection: "jobs", data: job("Seen by all") });
    const closed = await payload.create({ collection: "jobs", data: job("Seen by Editors", { state: "closed" }) });
    for (const person of [author, rep]) {
      const as = actAs(payload, await load(payload, person));
      await expect(as.create({ collection: "jobs", data: job("Nope") })).rejects.toThrow();
      await expect(as.update({ collection: "jobs", id: open.id, data: { title: "Nope" } })).rejects.toThrow();
      await expect(as.delete({ collection: "jobs", id: open.id })).rejects.toThrow();
      expect((await as.find({ collection: "jobs" })).docs.map((d) => d.title)).toEqual(["Seen by all"]);
    }
    await payload.delete({ collection: "jobs", id: open.id });
    await payload.delete({ collection: "jobs", id: closed.id });
  });

  it("keeps a Taken down Job from anyone who may edit Jobs but not take them down", async () => {
    const helper = await createPerson(payload, { permissions: ["jobs.read:all", "jobs.update:all"] });
    const as = actAs(payload, await load(payload, helper));
    const { id } = await payload.create({ collection: "jobs", data: job("Guarded") });

    await as.update({ collection: "jobs", id, data: { state: "closed" } });
    await expect(as.update({ collection: "jobs", id, data: { state: "taken-down" } })).rejects.toThrow(/Only an Editor/);

    await payload.update({ collection: "jobs", id, data: { state: "taken-down" } });
    await expect(as.update({ collection: "jobs", id, data: { state: "open" } })).rejects.toThrow(/Only an Editor/);
    await expect(as.update({ collection: "jobs", id, data: { title: "Renamed" } })).rejects.toThrow(/Only an Editor/);
    await payload.delete({ collection: "jobs", id });
  });
});

describe("how to apply", () => {
  it("needs a link or an email", async () => {
    await expect(payload.create({ collection: "jobs", data: job("Neither", { applyEmail: null }) })).rejects.toThrow(/Apply link/);
    const byLink = await payload.create({
      collection: "jobs",
      data: job("By link", { applyEmail: null, applyLink: "https://example.com/apply" }),
    });
    await expect(payload.update({ collection: "jobs", id: byLink.id, data: { applyLink: null } })).rejects.toThrow(/Apply link/);
    await payload.delete({ collection: "jobs", id: byLink.id });
  });

  it("takes only web addresses as a link", async () => {
    await expect(payload.create({ collection: "jobs", data: job("Bad link", { applyLink: "javascript:alert(1)" }) })).rejects.toThrow(
      /Apply link/,
    );
  });
});

describe("the Jobs page's list", () => {
  it("holds only Open Jobs, newest first", async () => {
    const make = (title: string, extra: Partial<Job>) => payload.create({ collection: "jobs", data: job(title, extra) });
    const made = [
      await make("Older", { postedAt: "2026-01-01T12:00:00.000Z" }),
      await make("Newer", { postedAt: "2026-02-01T12:00:00.000Z", tags: ["error-mitigation"] }),
      await make("Closed", { state: "closed" }),
      await make("Down", { state: "taken-down" }),
    ];
    expect(await openTitles()).toEqual(["Newer", "Older"]);
    expect((await findOpenJobs(payload))[0]).toMatchObject({ company: { name: "Quantum Source" }, type: "Full-time" });
    for (const { id } of made) await payload.delete({ collection: "jobs", id });
  });
});

describe("the closing date", () => {
  it("closes a Job once its last day is over, when the queued tasks run, and leaves the rest", async () => {
    const make = (title: string, extra: Partial<Job>) => payload.create({ collection: "jobs", data: job(title, extra) });
    const past = await make("Past", { closingDate: new Date(Date.now() - 2 * DAY).toISOString() });
    const today = await make("Today", { closingDate: new Date().toISOString() });
    const later = await make("Later", { closingDate: new Date(Date.now() + 2 * DAY).toISOString() });
    const never = await make("No date", {});

    await payload.jobs.queue({ task: "closeJobs", input: {} });
    await payload.jobs.run();

    const state = async ({ id }: Job) => (await payload.findByID({ collection: "jobs", id })).state;
    expect(await state(past)).toBe("closed");
    expect(await state(today)).toBe("open");
    expect(await state(later)).toBe("open");
    expect(await state(never)).toBe("open");

    // Three days on, the other two dates are over as well.
    expect(await closeExpiredJobs(payload, new Date(Date.now() + 3 * DAY))).toBe(2);
    expect(await openTitles()).toEqual(["No date"]);
    for (const { id } of [past, today, later, never]) await payload.delete({ collection: "jobs", id });
  });

  it("is checked by itself, on a schedule", async () => {
    await payload.jobs.handleSchedules();
    const { docs } = await payload.find({ collection: "payload-jobs", where: { taskSlug: { equals: "closeJobs" } }, overrideAccess: true });
    expect(docs).toHaveLength(1);
  });
});

describe("a Company with Jobs", () => {
  it("can't be deleted until its Jobs are", async () => {
    const { id } = await payload.create({ collection: "jobs", data: job("Holds its Company") });
    const as = actAs(payload, await load(payload, editor));
    await expect(as.delete({ collection: "companies", id: company })).rejects.toThrow(/has Jobs/);
    await payload.delete({ collection: "jobs", id });
    await as.delete({ collection: "companies", id: company });
  });
});
