import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import { createLocalReq, type Payload } from "payload";
import { schedulePublishHandler } from "@payloadcms/ui/utilities/schedulePublishHandler";
import { actAs } from "@/payload/access/act-as";
import { findPublishedEvents } from "@/payload/queries/events";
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

/** An Editor's draft Event, never published. */
async function draftBy(person: User, status: "draft" | "published" = "draft") {
  n += 1;
  const title = `Scheduled ${n}`;
  const as = actAs(payload, await load(payload, person));
  return as.create({
    collection: "events",
    data: { title, slug: `scheduled-${n}`, image, date: "2030-05-01T12:00:00.000Z", place: "Tel Aviv", _status: status },
    draft: status === "draft",
  });
}

/** What the Publish button's ▾ → Schedule drawer does when the person picks a time and saves. */
async function schedule(person: User, eventId: number, at: Date, type: "publish" | "unpublish" = "publish") {
  const req = await createLocalReq({ user: await load(payload, person) }, payload);
  // The handler's type asks for everything a server function receives; it reads only these.
  const args = { type, date: at, doc: { relationTo: "events", value: String(eventId) }, req };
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
