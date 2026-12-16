import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import { createLocalReq, type Payload } from "payload";
import { schedulePublishHandler } from "@payloadcms/ui/utilities/schedulePublishHandler";
import { actAs } from "@/payload/access/act-as";
import { findPublishedEvents } from "@/payload/queries/events";
import { checkPublishable, findFailedScheduledPublishes } from "@/payload/jobs/scheduled-publish";
import type { User } from "@/payload-types";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

let payload: Payload;
let editor: User;
let image: number;

beforeAll(async () => {
  payload = await getTestPayload();
  editor = await createPerson(payload, { roles: ["editor"] });
  const data = await sharp({ create: { width: 40, height: 40, channels: 3, background: "#3366cc" } }).png().toBuffer();
  image = (await payload.create({ collection: "media", data: {}, file: { data, name: "e.png", mimetype: "image/png", size: data.length } })).id;
});

let n = 0;

/** An Editor's draft Event, never published. `undated` leaves out the start date, which Publish requires. */
async function draftBy(person: User, status: "draft" | "published" = "draft", { undated = false } = {}) {
  n += 1;
  const title = `Scheduled ${n}`;
  const as = actAs(payload, await load(payload, person));
  return as.create({
    collection: "events",
    data: {
      title,
      slug: `scheduled-${n}`,
      image,
      ...(undated ? {} : { date: "2030-05-01T12:00:00.000Z" }),
      place: "Tel Aviv",
      _status: status,
    },
    draft: status === "draft",
  });
}

/** What the Publish button's ▾ → Schedule drawer does when the person picks a time and saves. */
async function schedule(person: User, eventId: number, at: Date, type: "publish" | "unpublish" = "publish") {
  const req = await createLocalReq({ user: await load(payload, person) }, payload);
  // The handler's type asks for everything a server function receives; it reads only these.
  const args = { type, date: at, doc: { relationTo: "events", value: String(eventId) }, req };
  return callHandler(args);
}

/** Cancel or Dismiss in the drawer: deletes one queued scheduled publish. */
async function deleteScheduled(person: User, jobId: number | string) {
  const req = await createLocalReq({ user: await load(payload, person) }, payload);
  return callHandler({ deleteID: jobId, req });
}

async function callHandler(args: Record<string, unknown>) {
  const result = (await schedulePublishHandler(args as unknown as Parameters<typeof schedulePublishHandler>[0])) as { error?: string };
  // The drawer shows these as a toast; here they'd make the later checks pass for the wrong reason.
  if (result.error) throw new Error(`Scheduling failed: ${result.error}`);
}

const minutesFromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000);
const isLive = async (title: string) => (await findPublishedEvents(payload)).some((e) => e.title === title);

/** What the Vercel Schedule's call does every 15 minutes (tests/scheduler.test.ts covers the call itself). */
const schedulerRuns = () => payload.jobs.run();

describe("scheduling an Event to publish", () => {
  it("makes the Event go live on the next scheduler run after that time", async () => {
    const event = await draftBy(editor);
    await schedule(editor, event.id, minutesFromNow(-1));
    expect(await isLive(event.title)).toBe(false);

    await schedulerRuns();

    expect(await isLive(event.title)).toBe(true);
    const { docs } = await payload.find({ collection: "audit-log", where: { collection: { equals: "events" }, recordId: { equals: String(event.id) } } });
    expect(docs).toEqual([expect.objectContaining({ action: "published", person: expect.objectContaining({ id: editor.id }) })]);
  });

  it("leaves the Event a draft on a run before that time", async () => {
    const event = await draftBy(editor);
    await schedule(editor, event.id, minutesFromNow(60));

    await schedulerRuns();

    expect(await isLive(event.title)).toBe(false);
  });

  it("doesn't publish if the person who scheduled it lost access in the meantime", async () => {
    const leaving = await createPerson(payload, { roles: ["editor"] });
    const event = await draftBy(leaving);
    await schedule(leaving, event.id, minutesFromNow(-1));
    await payload.update({ collection: "users", id: leaving.id, data: { turnedOff: true } });

    await schedulerRuns();

    expect(await isLive(event.title)).toBe(false);
  });

  it("is refused to someone who can't publish the Event", async () => {
    const event = await draftBy(editor);
    const author = await createPerson(payload, { roles: ["author"] });

    await expect(schedule(author, event.id, minutesFromNow(-1))).rejects.toThrow();
    await schedulerRuns();

    expect(await isLive(event.title)).toBe(false);
  });

  it("never unpublishes on a schedule: there is no scheduled unpublish", async () => {
    const event = await draftBy(editor, "published");
    await schedule(editor, event.id, minutesFromNow(-1), "unpublish");

    await schedulerRuns();

    expect(await isLive(event.title)).toBe(true);
  });
});

const publishedAuditEntries = async (eventId: number) =>
  (
    await payload.find({
      collection: "audit-log",
      where: { collection: { equals: "events" }, recordId: { equals: String(eventId) }, action: { equals: "published" } },
    })
  ).totalDocs;

describe("checking an Event can be published, before scheduling it", () => {
  it("says what's missing, the way Publish would", async () => {
    const event = await draftBy(editor, "draft", { undated: true });

    const result = await checkPublishable(payload, await load(payload, editor), "events", event.id);

    expect(result).toEqual({ ok: false, message: expect.stringContaining("Start date") });
  });

  it("passes a complete draft, and publishes nothing while checking", async () => {
    const event = await draftBy(editor);

    expect(await checkPublishable(payload, await load(payload, editor), "events", event.id)).toEqual({ ok: true });

    expect(await isLive(event.title)).toBe(false);
    expect(await publishedAuditEntries(event.id)).toBe(0);
    const stored = await payload.findByID({ collection: "events", id: event.id });
    expect(stored._status).toBe("draft");
  });

  it("tells nothing to someone who can't edit the Event", async () => {
    const event = await draftBy(editor, "draft", { undated: true });
    const author = await createPerson(payload, { roles: ["author"] });

    expect(await checkPublishable(payload, await load(payload, author), "events", event.id)).toBeNull();
  });
});

describe("a scheduled publish that fails", () => {
  it("is listed for the Editor with the reason, until they dismiss it", async () => {
    const event = await draftBy(editor);
    await schedule(editor, event.id, minutesFromNow(-1));
    // Edited after scheduling into something Publish refuses.
    const as = actAs(payload, await load(payload, editor));
    await as.update({ collection: "events", id: event.id, data: { date: null }, draft: true });

    await schedulerRuns();

    expect(await isLive(event.title)).toBe(false);
    const failed = await findFailedScheduledPublishes(payload, await load(payload, editor), "events", event.id);
    expect(failed).toEqual([{ id: expect.anything(), waitUntil: expect.any(String), message: expect.stringContaining("Start date") }]);

    await deleteScheduled(editor, failed![0].id);
    expect(await findFailedScheduledPublishes(payload, await load(payload, editor), "events", event.id)).toEqual([]);
  });

  it("isn't listed to someone who can't edit the Event", async () => {
    const event = await draftBy(editor, "draft", { undated: true });
    await schedule(editor, event.id, minutesFromNow(-1));
    await schedulerRuns();
    const author = await createPerson(payload, { roles: ["author"] });

    expect(await findFailedScheduledPublishes(payload, await load(payload, author), "events", event.id)).toBeNull();
  });
});
