import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import type { Payload } from "payload";
import { events as contentEvents } from "@/content/events";
import { actAs } from "@/payload/access/act-as";
import { seedEvents } from "@/payload/seed/events";
import { findPublishedEvents } from "@/payload/queries/events";
import { isUpcoming } from "@/lib/events";
import type { User } from "@/payload-types";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

const publicDir = path.resolve(process.cwd(), "public");

let payload: Payload;
let admin: User;
let editor: User;
let author: User;
let rep: User;
let image: number;

beforeAll(async () => {
  payload = await getTestPayload();
  admin = await createPerson(payload);
  editor = await createPerson(payload, { roles: ["editor"] });
  author = await createPerson(payload, { roles: ["author"] });
  rep = await createPerson(payload, { roles: ["companyRep"] });
  const data = await sharp({ create: { width: 40, height: 40, channels: 3, background: "#3366cc" } }).png().toBuffer();
  image = (await payload.create({ collection: "media", data: {}, file: { data, name: "e.png", mimetype: "image/png", size: data.length } })).id;
});

const draftEvent = (title: string) => ({
  title,
  slug: title.toLowerCase().replace(/\W+/g, "-"),
  image,
  date: "2030-05-01T12:00:00.000Z",
  place: "Tel Aviv",
});

describe("Upcoming", () => {
  const at = (iso: string) => new Date(iso);

  it("is true through the whole day of the Event in Israel, and false the day after", () => {
    const event = { date: "2026-12-14T12:00:00.000Z" };
    expect(isUpcoming(event, at("2026-12-13T08:00:00Z"))).toBe(true);
    // 23:30 in Israel on the day itself (UTC+2).
    expect(isUpcoming(event, at("2026-12-14T21:30:00Z"))).toBe(true);
    // 00:30 in Israel the next day.
    expect(isUpcoming(event, at("2026-12-14T22:30:00Z"))).toBe(false);
  });

  it("follows the end date of a multi-day Event", () => {
    const event = { date: "2026-11-02T12:00:00.000Z", end: "2026-11-04T12:00:00.000Z" };
    expect(isUpcoming(event, at("2026-11-03T10:00:00Z"))).toBe(true);
    expect(isUpcoming(event, at("2026-11-05T10:00:00Z"))).toBe(false);
  });

  it("treats an Event whose date is to be announced as upcoming", () => {
    expect(isUpcoming({ date: null }, at("2026-12-14T10:00:00Z"))).toBe(true);
  });

  it("reads a date picked at midnight Israel time as that day, not the day before", () => {
    // Midnight 2026-12-20 in Israel is 22:00 UTC on the 19th.
    const event = { date: "2026-12-19T22:00:00.000Z" };
    expect(isUpcoming(event, at("2026-12-20T20:00:00Z"))).toBe(true);
    expect(isUpcoming(event, at("2026-12-20T22:30:00Z"))).toBe(false);
  });
});

describe("Who may change Events", () => {
  it("lets Editors and the Admin create, edit, publish, unpublish and delete", async () => {
    for (const person of [editor, admin]) {
      const as = actAs(payload, await load(payload, person));
      const created = await as.create({ collection: "events", data: { ...draftEvent(`By ${person.id}`), _status: "draft" }, draft: true });
      const published = await as.update({ collection: "events", id: created.id, data: { subtitle: "Edited", _status: "published" } });
      expect(published._status).toBe("published");
      const unpublished = await as.update({ collection: "events", id: created.id, data: { _status: "draft" } });
      expect(unpublished._status).toBe("draft");
      await as.delete({ collection: "events", id: created.id });
    }
  });

  it("refuses Authors, Company Reps and Visitors, who see only published Events", async () => {
    const draft = await payload.create({ collection: "events", data: { ...draftEvent("Secret draft"), _status: "draft" }, draft: true });
    for (const person of [author, rep]) {
      const as = actAs(payload, await load(payload, person));
      await expect(as.create({ collection: "events", data: draftEvent(`Intruder ${person.id}`) })).rejects.toThrow();
      await expect(as.update({ collection: "events", id: draft.id, data: { _status: "published" } })).rejects.toThrow();
      await expect(as.delete({ collection: "events", id: draft.id })).rejects.toThrow();
      const { docs } = await as.find({ collection: "events", draft: true, limit: 0 });
      expect(docs.map((d) => d.title)).not.toContain("Secret draft");
    }
    const visible = await payload.find({ collection: "events", draft: true, limit: 0, overrideAccess: false });
    expect(visible.docs.map((d) => d.title)).not.toContain("Secret draft");
    await payload.delete({ collection: "events", id: draft.id });
  });

  it("asks for a date unless it's to be announced, and drops the dates when it is", async () => {
    const undated: Partial<ReturnType<typeof draftEvent>> = draftEvent("No date");
    delete undated.date;
    await expect(payload.create({ collection: "events", data: { ...(undated as ReturnType<typeof draftEvent>), _status: "published" } })).rejects.toThrow(/date/i);
    const tba = await payload.create({
      collection: "events",
      data: { ...draftEvent("To be announced"), dateToBeAnnounced: true, end: "2030-05-02T12:00:00.000Z", _status: "published" },
    });
    expect(tba.date ?? null).toBeNull();
    expect(tba.end ?? null).toBeNull();
    await payload.delete({ collection: "events", id: tba.id });
  });
});

describe("Events seed", () => {
  it("copies every Event from src/content, published, with its gallery, and a rerun makes no duplicates", async () => {
    const photos = contentEvents.reduce((n, e) => n + 1 + (e.gallery?.length ?? 0), 0);
    const mediaBefore = (await payload.count({ collection: "media" })).totalDocs;

    expect(await seedEvents(payload, { publicDir })).toEqual({ created: contentEvents.length, updated: 0, skipped: false });
    expect(await seedEvents(payload, { publicDir })).toEqual({ created: 0, updated: contentEvents.length, skipped: false });

    expect((await payload.count({ collection: "events" })).totalDocs).toBe(contentEvents.length);
    expect((await payload.count({ collection: "media" })).totalDocs - mediaBefore).toBe(photos);
  });

  it("skips at build time once Events exist", async () => {
    expect(await seedEvents(payload, { publicDir, onlyIfEmpty: true })).toMatchObject({ skipped: true });
  });
});

describe("Events on the site", () => {
  const now = new Date("2026-12-14T10:00:00Z");
  const upcomingOnDec14 = ["quantumnow-2027", "golden-qubit-2026", "hands-on-quantum-coding-online"];

  it("shows the same Events, details and order as before", async () => {
    const shown = await findPublishedEvents(payload, now);
    expect(shown.map((e) => e.slug)).toEqual(contentEvents.map((e) => e.slug));
    for (const [i, e] of contentEvents.entries()) {
      const s = shown[i];
      expect({
        title: s.title,
        subtitle: s.subtitle,
        date: s.date,
        end: s.end,
        time: s.time,
        place: s.place,
        address: s.address,
        kind: s.kind,
        role: s.role,
        body: s.body,
        register: s.register,
        registerNote: s.registerNote,
        registrationCode: s.registrationCode,
        organizer: s.organizer,
        invite: s.invite,
        links: s.links,
        legacyId: s.legacyId,
        upcoming: s.upcoming,
        photos: s.gallery?.length,
      }).toEqual({
        title: e.title,
        subtitle: e.subtitle,
        date: e.date,
        end: e.end,
        time: e.time,
        place: e.place,
        address: e.address,
        kind: e.kind,
        role: e.role,
        body: e.body,
        register: e.register,
        registerNote: e.registerNote,
        registrationCode: e.registrationCode,
        organizer: e.organizer,
        invite: e.invite,
        links: e.links,
        legacyId: e.legacyId,
        upcoming: upcomingOnDec14.includes(e.slug),
        photos: e.gallery?.length,
      });
      expect(s.image.src).toMatch(/\.jpg$/);
    }
  });

  it("keeps the About text's paragraphs, headings and lists", async () => {
    const [quantumNow] = await findPublishedEvents(payload, now);
    const nodes = quantumNow.about?.root.children.map((n) => n.type);
    const source = contentEvents[0].about!.map((b) => (typeof b === "string" ? "paragraph" : "heading" in b ? "heading" : "list"));
    expect(nodes).toEqual(source);
  });

  it("hides drafts, and an Event moves to past by itself once its day is over", async () => {
    await payload.create({ collection: "events", data: { ...draftEvent("Draft only"), _status: "draft" }, draft: true });
    const shown = await findPublishedEvents(payload, new Date("2026-12-15T10:00:00Z"));
    expect(shown.map((e) => e.title)).not.toContain("Draft only");
    expect(shown.find((e) => e.slug === "golden-qubit-2026")?.upcoming).toBe(false);
  });

  it("drops photos whose image was deleted, and the gallery once none are left", async () => {
    const { docs } = await payload.find({ collection: "events", where: { slug: { equals: "hands-on-quantum-coding-2026" } }, depth: 0 });
    const event = docs[0];
    if (!event) throw new Error("hands-on-quantum-coding-2026 not seeded");
    for (const { image } of event.gallery ?? []) await payload.delete({ collection: "media", id: image as number });
    const shown = await findPublishedEvents(payload, now);
    expect(shown.find((e) => e.slug === "hands-on-quantum-coding-2026")?.gallery).toBeUndefined();
  });
});
