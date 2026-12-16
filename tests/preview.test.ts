import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import { createLocalReq, type Payload } from "payload";
import { actAs } from "@/payload/access/act-as";
import { Events } from "@/payload/collections/Events";
import { findEventPreview, findPublishedEvents } from "@/payload/queries/events";
import type { Event, User } from "@/payload-types";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

let payload: Payload;
let admin: User;
let editor: User;
let image: number;

beforeAll(async () => {
  payload = await getTestPayload();
  admin = await createPerson(payload);
  editor = await createPerson(payload, { roles: ["editor"] });
  const data = await sharp({ create: { width: 40, height: 40, channels: 3, background: "#3366cc" } }).png().toBuffer();
  image = (await payload.create({ collection: "media", data: {}, file: { data, name: "e.png", mimetype: "image/png", size: data.length } })).id;
});

let n = 0;
const fields = () => {
  n += 1;
  return { title: `Preview ${n}`, slug: `preview-${n}`, image, date: "2030-05-01T12:00:00.000Z", place: "Haifa" };
};

/** A published Event with unpublished changes on top, as autosave leaves it while an Editor works. */
async function publishedWithDraftChanges() {
  const as = actAs(payload, await load(payload, editor));
  const event = await as.create({ collection: "events", data: { ...fields(), _status: "published" } });
  await as.update({ collection: "events", id: event.id, data: { title: `${event.title}, renamed`, _status: "draft" }, draft: true });
  return event;
}

describe("Preview", () => {
  it("shows the unpublished changes to someone who can edit the Event, while the site still shows the published one", async () => {
    const event = await publishedWithDraftChanges();

    for (const person of [editor, admin]) {
      const preview = await findEventPreview(payload, await load(payload, person), event.id);
      expect(preview).toEqual({ event: expect.objectContaining({ title: `${event.title}, renamed` }) });
    }
    const live = await findPublishedEvents(payload);
    expect(live.map((e) => e.title)).toContain(event.title);
    expect(live.map((e) => e.title)).not.toContain(`${event.title}, renamed`);
  });

  it("shows a never-published draft to an Editor", async () => {
    const as = actAs(payload, await load(payload, editor));
    const draft = await as.create({ collection: "events", data: { ...fields(), _status: "draft" }, draft: true });

    expect(await findEventPreview(payload, await load(payload, editor), draft.id)).toEqual({
      event: expect.objectContaining({ title: draft.title }),
    });
  });

  it("shows nothing to anyone who can't edit the Event", async () => {
    const event = await publishedWithDraftChanges();
    const author = await createPerson(payload, { roles: ["author"] });
    const rep = await createPerson(payload, { roles: ["companyRep"] });
    const turnedOff = await createPerson(payload, { roles: ["editor"] });
    await payload.update({ collection: "users", id: turnedOff.id, data: { turnedOff: true } });

    expect(await findEventPreview(payload, null, event.id)).toBeNull();
    for (const person of [author, rep, turnedOff]) {
      expect(await findEventPreview(payload, await load(payload, person), event.id)).toBeNull();
    }
    // Edit without read: Payload's draft read would return the published version, shown as if it were the draft.
    const editOnly = await createPerson(payload, { permissions: ["events.update:all"] });
    expect(await findEventPreview(payload, await load(payload, editOnly), event.id)).toBeNull();
    // An Editor who hasn't entered this session's authenticator code can do nothing yet.
    expect(await findEventPreview(payload, await load(payload, editor, { codeEntered: false }), event.id)).toBeNull();
  });

  it("shows nothing for an Event that doesn't exist", async () => {
    const as = await load(payload, editor);
    expect(await findEventPreview(payload, as, 999_999)).toBeNull();
    expect(await findEventPreview(payload, as, "not-an-id")).toBeNull();
  });

  it("says what's missing when the draft has no main image yet", async () => {
    const as = actAs(payload, await load(payload, editor));
    const noImage: Partial<ReturnType<typeof fields>> = fields();
    delete noImage.image;
    const draft = await as.create({ collection: "events", data: { ...noImage, _status: "draft" } as Event, draft: true });

    expect(await findEventPreview(payload, await load(payload, editor), draft.id)).toEqual({ missing: "image" });
  });
});

describe("the Preview button on the Event edit screen", () => {
  const previewUrl = async (person: User | null, doc: Pick<Event, "id">) => {
    const req = await createLocalReq({ user: person ? await load(payload, person) : undefined }, payload);
    const preview = Events.admin?.preview;
    if (!preview) throw new Error("Events has no Preview button");
    return preview(doc as Record<string, unknown>, { req, token: null, locale: "en" });
  };

  it("links to the Event's preview page for someone who can edit it", async () => {
    expect(await previewUrl(editor, { id: 7 })).toBe("/preview/events/7");
  });

  it("isn't shown to anyone else", async () => {
    const author = await createPerson(payload, { roles: ["author"] });
    expect(await previewUrl(author, { id: 7 })).toBeNull();
    expect(await previewUrl(null, { id: 7 })).toBeNull();
    const editOnly = await createPerson(payload, { permissions: ["events.update:all"] });
    expect(await previewUrl(editOnly, { id: 7 })).toBeNull();
  });
});
