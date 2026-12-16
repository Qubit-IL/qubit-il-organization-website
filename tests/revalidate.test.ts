import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";
import type { Payload } from "payload";
import { revalidateTag } from "next/cache";
import { actAs } from "@/payload/access/act-as";
import { EVENTS_TAG } from "@/payload/collections/Events";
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

beforeEach(() => vi.mocked(revalidateTag).mockClear());

const refreshedEventPages = () => vi.mocked(revalidateTag).mock.calls.some(([tag]) => tag === EVENTS_TAG);

let n = 0;
const fields = () => {
  n += 1;
  return { title: `Cache ${n}`, slug: `cache-${n}`, image, date: "2030-05-01T12:00:00.000Z", place: "Haifa" };
};

describe("refreshing the public Event pages after a save", () => {
  it("doesn't happen for a new empty draft, as /admin's create screen saves while it renders (where Next forbids it)", async () => {
    const as = actAs(payload, await load(payload, editor));
    await as.create({ collection: "events", data: {} as never, draft: true });

    expect(refreshedEventPages()).toBe(false);
  });

  it("doesn't happen for a new draft with content", async () => {
    const as = actAs(payload, await load(payload, editor));
    await as.create({ collection: "events", data: { ...fields(), _status: "draft" }, draft: true });

    expect(refreshedEventPages()).toBe(false);
  });

  it("happens on publish and on unpublish", async () => {
    const as = actAs(payload, await load(payload, editor));
    const event = await as.create({ collection: "events", data: { ...fields(), _status: "published" } });
    expect(refreshedEventPages()).toBe(true);

    vi.mocked(revalidateTag).mockClear();
    await as.update({ collection: "events", id: event.id, data: { _status: "draft" } });
    expect(refreshedEventPages()).toBe(true);
  });

  it("happens on unpublish of an Event with draft changes on top, as autosave leaves it", async () => {
    const as = actAs(payload, await load(payload, editor));
    const event = await as.create({ collection: "events", data: { ...fields(), _status: "published" } });
    await as.update({ collection: "events", id: event.id, data: { title: "Autosaved change", _status: "draft" }, draft: true });
    vi.mocked(revalidateTag).mockClear();

    await as.update({ collection: "events", id: event.id, data: { _status: "draft" } });

    expect(refreshedEventPages()).toBe(true);
  });

  it("happens on delete", async () => {
    const as = actAs(payload, await load(payload, editor));
    const event = await as.create({ collection: "events", data: { ...fields(), _status: "published" } });
    vi.mocked(revalidateTag).mockClear();

    await as.delete({ collection: "events", id: event.id });

    expect(refreshedEventPages()).toBe(true);
  });
});
