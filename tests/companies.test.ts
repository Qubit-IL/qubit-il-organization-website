import path from "node:path";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { revalidateTag } from "next/cache";
import sharp from "sharp";
import { createLocalReq, type Payload } from "payload";
import { up as addMembersAndGraduates } from "@/payload/migrations/20261223_160000_add_members_and_leap_graduates";
import { up as correctQuantumPulse } from "@/payload/migrations/20261227_210000_quantum_pulse";
import { up as addTechnologies } from "@/payload/migrations/20261227_213000_company_technologies";
import { actAs } from "@/payload/access/act-as";
import { addCompanies, seedCompanies } from "@/payload/seed/companies";
import { findPublishedDirectory } from "@/payload/queries/companies";
import { COMPANIES_TAG } from "@/payload/collections/Companies";
import { academia, companies, partners, startups } from "@/content/ecosystem";
import type { Company, User } from "@/payload-types";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

const publicDir = path.resolve(process.cwd(), "public");

let payload: Payload;
let admin: User;
let editor: User;
let author: User;
let rep: User;
let logo: number;

beforeAll(async () => {
  payload = await getTestPayload();
  admin = await createPerson(payload);
  editor = await createPerson(payload, { roles: ["editor"] });
  author = await createPerson(payload, { roles: ["author"] });
  rep = await createPerson(payload, { roles: ["companyRep"] });
  const data = await sharp({ create: { width: 40, height: 20, channels: 4, background: "#ffffff00" } }).png().toBuffer();
  logo = (await payload.create({ collection: "media", data: {}, file: { data, name: "l.png", mimetype: "image/png", size: data.length } })).id;
});

const company = (name: string) => ({ name, logo, kind: "business" as const, order: 100 });

describe("Who may change Companies", () => {
  it("lets Editors and the Admin create, edit, publish, unpublish and delete", async () => {
    for (const person of [editor, admin]) {
      const as = actAs(payload, await load(payload, person));
      const created = await as.create({ collection: "companies", data: { ...company(`By ${person.id}`), _status: "draft" }, draft: true });
      const published = await as.update({
        collection: "companies",
        id: created.id,
        data: { website: "https://example.com", tags: ["hardware", "sensing"], member: true, partner: true, _status: "published" },
      });
      expect(published).toMatchObject({ _status: "published", member: true, partner: true, tags: ["hardware", "sensing"] });
      const unpublished = await as.update({ collection: "companies", id: created.id, data: { _status: "draft" } });
      expect(unpublished._status).toBe("draft");
      await as.delete({ collection: "companies", id: created.id });
    }
  });

  it("refuses Authors, Company Reps and Visitors, who see only published Companies", async () => {
    const draft = await payload.create({ collection: "companies", data: { ...company("Stealth Startup"), _status: "draft" }, draft: true });
    for (const person of [author, rep]) {
      const as = actAs(payload, await load(payload, person));
      await expect(as.create({ collection: "companies", data: company(`Intruder ${person.id}`) })).rejects.toThrow();
      await expect(as.update({ collection: "companies", id: draft.id, data: { _status: "published" } })).rejects.toThrow();
      await expect(as.delete({ collection: "companies", id: draft.id })).rejects.toThrow();
      const { docs } = await as.find({ collection: "companies", draft: true, limit: 0 });
      expect(docs.map((d) => d.name)).not.toContain("Stealth Startup");
    }
    const visible = await payload.find({ collection: "companies", draft: true, limit: 0, overrideAccess: false });
    expect(visible.docs.map((d) => d.name)).not.toContain("Stealth Startup");
    await payload.delete({ collection: "companies", id: draft.id });
  });

  it("asks for a logo before publishing", async () => {
    const as = actAs(payload, await load(payload, editor));
    await expect(
      as.create({ collection: "companies", data: { name: "No Logo", kind: "academia", _status: "published" } as never }),
    ).rejects.toThrow(/logo/i);
  });
});

describe("Companies seed", () => {
  it("copies the 39 Companies from src/content, published, with their logos, and a rerun makes no duplicates", async () => {
    const mediaBefore = (await payload.count({ collection: "media" })).totalDocs;

    const total = partners.length + companies.length + startups.length + academia.length;
    expect(total).toBe(39);
    expect(await seedCompanies(payload, { publicDir })).toEqual({ created: total, updated: 0, skipped: false });
    expect(await seedCompanies(payload, { publicDir })).toEqual({ created: 0, updated: total, skipped: false });

    expect((await payload.count({ collection: "companies", where: { _status: { equals: "published" } } })).totalDocs).toBe(total);
    expect((await payload.count({ collection: "media" })).totalDocs - mediaBefore).toBe(total);
    const dream = await payload.find({ collection: "companies", where: { name: { equals: "Dream Security" } }, depth: 1 });
    expect((dream.docs[0].logo as { mimeType?: string }).mimeType).toBe("image/svg+xml");
  });

  it("skips at build time once Companies exist", async () => {
    expect(await seedCompanies(payload, { publicDir, onlyIfEmpty: true })).toMatchObject({ skipped: true });
  });
});

describe("Companies on the ecosystem and About pages", () => {
  const names = (orgs: { name: string }[]) => orgs.map((o) => o.name);

  it("shows the same Companies, links and order as before", async () => {
    const shown = await findPublishedDirectory(payload);
    expect(names(shown.partners)).toEqual(["Harel GUTS Innovation Hub", "Deloitte"]);
    expect(names(shown.members)).toEqual(names(companies.filter((c) => c.member)));
    expect(names(shown.businesses)).toEqual(names(companies));
    expect(names(shown.academia)).toEqual(names(academia));
    expect(shown.businesses.map((c) => c.href)).toEqual(companies.map((c) => c.href));
    // The technology filter works from these.
    expect(shown.businesses.find((c) => c.name === "Qedma")?.tags).toEqual(["software", "error-mitigation"]);
    expect(shown.businesses.find((c) => c.name === "Dream Security")?.tags).toEqual([]);
    expect(shown.partners.every((p) => p.href === undefined)).toBe(true);
    for (const org of [...shown.partners, ...shown.businesses, ...shown.academia]) expect(org.logo).toMatch(/\.(png|svg)$/);
  });

  it("lists a Company that's both a Member and a Partner in both groups and in the directory", async () => {
    const { docs } = await payload.find({ collection: "companies", where: { name: { equals: "Classiq" } } });
    await payload.update({ collection: "companies", id: docs[0].id, data: { partner: true } });

    const shown = await findPublishedDirectory(payload);
    expect(names(shown.partners)).toContain("Classiq");
    expect(names(shown.members)).toContain("Classiq");
    expect(names(shown.businesses)).toContain("Classiq");
    await payload.update({ collection: "companies", id: docs[0].id, data: { partner: false } });
  });

  it("hides drafts, and a Company unpublished in /admin leaves the page", async () => {
    await payload.create({ collection: "companies", data: { ...company("Not Yet Launched"), _status: "draft" }, draft: true });
    const { docs } = await payload.find({ collection: "companies", where: { name: { equals: "Qedma" } } });
    await payload.update({ collection: "companies", id: docs[0].id, data: { _status: "draft" } });

    const shown = await findPublishedDirectory(payload);
    expect(names(shown.businesses)).not.toContain("Not Yet Launched");
    expect(names(shown.businesses)).not.toContain("Qedma");
    await payload.update({ collection: "companies", id: docs[0].id, data: { _status: "published" } });
  });

  it("leaves out a Company whose logo was deleted instead of failing", async () => {
    const { docs } = await payload.find({ collection: "companies", where: { name: { equals: "QOMBAT" } }, depth: 0 });
    await payload.delete({ collection: "media", id: docs[0].logo as number });

    const shown = await findPublishedDirectory(payload);
    expect(names(shown.businesses)).not.toContain("QOMBAT");
  });
});

describe("LEAP graduates and emerging startups", () => {
  const names = (orgs: { name: string }[]) => orgs.map((o) => o.name);

  it("shows LEAP graduates by cohort, and not among the ecosystem companies or Members", async () => {
    const later = await payload.create({
      collection: "companies",
      data: { ...company("Second Cohort"), startupTier: "leap-graduate", leapCohort: 2, _status: "published" },
    });
    const emerging = await payload.create({
      collection: "companies",
      data: { ...company("Just Starting"), startupTier: "emerging-startup", _status: "published" },
    });

    const shown = await findPublishedDirectory(payload);
    expect(shown.leapCohorts.map((c) => [c.cohort, names(c.orgs)])).toEqual([
      [1, ["Qubicalz", "Queen", "QSphera", "PhotoniQx", "TrafixCT"]],
      [2, ["Second Cohort"]],
    ]);
    expect(names(shown.emergingStartups)).toEqual(["Just Starting"]);
    for (const name of ["Qubicalz", "Second Cohort", "Just Starting"]) {
      expect(names(shown.businesses)).not.toContain(name);
      expect(names(shown.members)).not.toContain(name);
    }

    // Once it joins, it's a Member like any other.
    await payload.update({ collection: "companies", id: later.id, data: { member: true } });
    const joined = await findPublishedDirectory(payload);
    expect(names(joined.members)).toContain("Second Cohort");
    expect(names(joined.businesses)).toContain("Second Cohort");
    expect(joined.leapCohorts.map((c) => c.cohort)).toEqual([1]);
    for (const { id } of [later, emerging]) await payload.delete({ collection: "companies", id });
  });

  it("asks for the cohort's number for a LEAP graduate", async () => {
    await expect(
      payload.create({ collection: "companies", data: { ...company("No Cohort"), startupTier: "leap-graduate", _status: "published" } }),
    ).rejects.toThrow(/cohort/i);
  });

  it("is added once to a database seeded before it, with the new Members, keeping what Editors changed", async () => {
    const added = ["IonQ", "Qlerate", "Q.security", "Qryptonite", ...names(startups)];
    await payload.delete({ collection: "companies", where: { name: { in: added } } });
    await payload.update({ collection: "companies", where: { name: { equals: "QuantumXLabs" } }, data: { member: false } });
    await payload.update({ collection: "companies", where: { name: { equals: "Classiq" } }, data: { website: "https://edited.example" } });
    const migrate = async () =>
      addMembersAndGraduates({
        db: (payload.db as unknown as { drizzle: never }).drizzle,
        payload,
        req: await createLocalReq({}, payload),
      });

    await migrate();
    await migrate();

    const shown = await findPublishedDirectory(payload);
    expect(names(shown.members)).toEqual(names(companies.filter((c) => c.member)));
    expect(names(shown.leapCohorts[0].orgs)).toEqual(names(startups));
    expect((await payload.count({ collection: "companies", where: { name: { in: added } } })).totalDocs).toBe(added.length);
    expect(shown.members.find((m) => m.name === "Classiq")?.href).toBe("https://edited.example");
    expect(await addCompanies(payload, await createLocalReq({}, payload), { publicDir, names: added })).toEqual([]);
    await payload.update({ collection: "companies", where: { name: { equals: "Classiq" } }, data: { website: "https://www.classiq.io" } });
  });
});

describe("correcting Quantum Pulse", () => {
  const migrate = async () =>
    correctQuantumPulse({ db: (payload.db as unknown as { drizzle: never }).drizzle, payload, req: await createLocalReq({}, payload) });

  it("replaces the unrelated company's name, logo and website, and makes it a Member, once", async () => {
    const { docs } = await payload.find({ collection: "companies", where: { name: { equals: "Quantum Pulse" } }, depth: 0 });
    await payload.update({
      collection: "companies",
      id: docs[0].id,
      data: { name: "QuantumPulse Technologies", website: "https://wrong.example", member: false, logo, tags: ["hardware"] },
    });

    await migrate();
    const media = (await payload.count({ collection: "media" })).totalDocs;
    await migrate();

    expect((await payload.count({ collection: "media" })).totalDocs).toBe(media);
    const fixed = await payload.findByID({ collection: "companies", id: docs[0].id, depth: 1 });
    expect(fixed).toMatchObject({ name: "Quantum Pulse", website: "https://quantumpulse.ventures/", member: true, tags: [], _status: "published" });
    expect((fixed.logo as { filename?: string }).filename).toMatch(/^quantum-pulse.*\.svg$/);
    const shown = await findPublishedDirectory(payload);
    expect(shown.members.map((m) => m.name)).toContain("Quantum Pulse");
    expect(shown.businesses.map((m) => m.name)).toContain("Quantum Pulse");
  });
});

describe("refreshing the ecosystem and About pages", () => {
  const refreshed = () => vi.mocked(revalidateTag).mock.calls.some(([tag]) => tag === COMPANIES_TAG);

  it("happens when an Editor saves a Company or replaces a logo", async () => {
    const as = actAs(payload, await load(payload, editor));
    const { docs } = await as.find({ collection: "companies", where: { name: { equals: "Classiq" } }, depth: 0 });

    vi.mocked(revalidateTag).mockClear();
    await as.update({ collection: "companies", id: docs[0].id, data: { website: "https://classiq.io" } });
    expect(refreshed()).toBe(true);

    vi.mocked(revalidateTag).mockClear();
    await as.update({ collection: "media", id: docs[0].logo as number, data: { alt: "Classiq logo" } });
    expect(refreshed()).toBe(true);
  });
});

describe("giving Companies their technologies", () => {
  it("fills in the ones that had none and keeps what an Editor chose", async () => {
    const find = async (name: string) =>
      (await payload.find({ collection: "companies", where: { name: { equals: name } }, limit: 1, depth: 0 })).docs[0];
    const set = async (name: string, tags: Company["tags"]) =>
      payload.update({ collection: "companies", id: (await find(name)).id, data: { tags } });
    await set("Qarakal", []);
    await set("ROSH Electroptics", ["sensing"]);

    await addTechnologies({ db: (payload.db as unknown as { drizzle: never }).drizzle, payload, req: await createLocalReq({}, payload) });

    expect((await find("Qarakal")).tags).toEqual(["hardware", "software"]);
    expect((await find("ROSH Electroptics")).tags).toEqual(["sensing"]);
    for (const { name, tags } of companies.filter((c) => c.name === "Quantum Pulse" || c.name === "QuantumXLabs"))
      expect((await find(name)).tags).toEqual(tags);
  });
});
