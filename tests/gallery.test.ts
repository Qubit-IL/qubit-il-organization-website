import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import type { Payload } from "payload";
import { actAs } from "@/payload/access/act-as";
import { whyRefused } from "@/payload/media-limits";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

const MB = 1024 * 1024;

let payload: Payload;

beforeAll(async () => {
  payload = await getTestPayload();
});

describe("Which files the gallery takes", () => {
  it("takes JPG, PNG, WebP and AVIF photos up to 10 MB", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp", "image/avif"]) {
      expect(whyRefused({ name: "photo", type, size: 10 * MB })).toBeNull();
    }
  });

  it("refuses a video, naming it", () => {
    expect(whyRefused({ name: "keynote.mp4", type: "video/mp4", size: 40 * MB })).toBe(
      "keynote.mp4 is a video. The gallery takes photos only: JPG, PNG, WebP or AVIF.",
    );
  });

  it("refuses other files, SVG included, naming them", () => {
    expect(whyRefused({ name: "agenda.pdf", type: "application/pdf", size: MB })).toBe(
      "agenda.pdf isn't a JPG, PNG, WebP or AVIF photo.",
    );
    expect(whyRefused({ name: "logo.svg", type: "image/svg+xml", size: 1000 })).toMatch(/^logo\.svg isn't/);
    expect(whyRefused({ name: "anim.gif", type: "image/gif", size: 1000 })).toMatch(/^anim\.gif isn't/);
  });

  it("refuses a photo over 10 MB, naming it and its size", () => {
    expect(whyRefused({ name: "stage.jpg", type: "image/jpeg", size: 14.2 * MB })).toBe(
      "stage.jpg is 14.2 MB. Photos must be 10 MB or smaller.",
    );
  });
});

describe("An Event's gallery", () => {
  it("keeps the photos in the order saved, each with its optional caption", async () => {
    const editor = await load(payload, await createPerson(payload, { roles: ["editor"] }));
    const as = actAs(payload, editor);
    const photo = async (name: string) => {
      const data = await sharp({ create: { width: 200, height: 120, channels: 3, background: "#3366cc" } }).jpeg().toBuffer();
      return as.create({ collection: "media", data: {}, file: { data, name, mimetype: "image/jpeg", size: data.length } });
    };
    const [a, b, c] = [await photo("a.jpg"), await photo("b.jpg"), await photo("c.jpg")];
    const event = await as.create({
      collection: "events",
      data: {
        title: "Gallery test",
        place: "Tel Aviv",
        date: "2026-11-01T00:00:00.000Z",
        image: a.id,
        slug: `gallery-test-${Date.now()}`,
        gallery: [{ image: a.id }, { image: b.id, caption: "The panel" }, { image: c.id }],
      },
    });

    // Dragging the last photo to the front, then saving.
    const [first, second, third] = event.gallery!;
    const saved = await as.update({ collection: "events", id: event.id, data: { gallery: [third, first, second] } });

    const ids = saved.gallery!.map((g) => (typeof g.image === "object" ? g.image.id : g.image));
    expect(ids).toEqual([c.id, a.id, b.id]);
    expect(saved.gallery!.map((g) => g.caption ?? null)).toEqual([null, null, "The panel"]);
  });
});
