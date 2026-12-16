import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import type { Payload } from "payload";
import { actAs, type ActingAs } from "@/payload/access/act-as";
import { toWebAddress } from "@/payload/collections/Events";
import type { Event } from "@/payload-types";
import { getTestPayload } from "./helpers/payload";
import { createPerson, load } from "./helpers/people";

let payload: Payload;
let as: ActingAs;
let image: number;

beforeAll(async () => {
  payload = await getTestPayload();
  const editor = await createPerson(payload, { roles: ["editor"] });
  as = actAs(payload, await load(payload, editor));
  const data = await sharp({ create: { width: 40, height: 40, channels: 3, background: "#3366cc" } }).png().toBuffer();
  image = (await payload.create({ collection: "media", data: {}, file: { data, name: "e.png", mimetype: "image/png", size: data.length } })).id;
});

const fields = (title: string) => ({ title, image, date: "2030-05-01T12:00:00.000Z", place: "Tel Aviv" });
const newDraft = (title: string) =>
  as.create({ collection: "events", data: { ...fields(title), _status: "draft" } as Event, draft: true });

describe("an Event's web address", () => {
  it("is made from the title: lowercase words joined by dashes", () => {
    expect(toWebAddress("Golden Qubit 2026")).toBe("golden-qubit-2026");
    expect(toWebAddress("  Quantum & AI: Panel!  ")).toBe("quantum-ai-panel");
    expect(toWebAddress("Q2B — Tel Aviv")).toBe("q2b-tel-aviv");
  });

  it("is filled in from the title on a new draft", async () => {
    const draft = await newDraft("Golden Qubit Gala");
    expect(draft.slug).toBe("golden-qubit-gala");
  });

  it("follows the title as it's typed on /admin's create screen, until the first publish", async () => {
    // The create screen saves an empty draft as it opens, then autosaves as the Editor types.
    const empty = await as.create({ collection: "events", data: {} as Event, draft: true });
    const typing = (title: string) =>
      as.update({ collection: "events", id: empty.id, data: { ...fields(title) }, draft: true, autosave: true });
    expect((await typing("Spring")).slug).toBe("spring");
    expect((await typing("Spring Meetup Haifa")).slug).toBe("spring-meetup-haifa");

    await as.update({ collection: "events", id: empty.id, data: { _status: "published" } });
    const renamed = await as.update({ collection: "events", id: empty.id, data: { title: "Spring Meetup Tel Aviv" }, draft: true, autosave: true });
    expect(renamed.slug).toBe("spring-meetup-haifa");
  });

  it("stays put once published, so shared links keep working", async () => {
    const draft = await newDraft("Summer Summit");
    await as.update({ collection: "events", id: draft.id, data: { _status: "published" } });
    const renamed = await as.update({ collection: "events", id: draft.id, data: { title: "Summer Summit 2030" }, draft: true });
    expect(renamed.slug).toBe("summer-summit");
  });

  it("stays put on an Event created already published, as the seed and import do", async () => {
    const event = await as.create({ collection: "events", data: { ...fields("Winter Gala"), slug: "winter-gala", _status: "published" } as Event });
    const renamed = await as.update({ collection: "events", id: event.id, data: { title: "Winter Gala 2030" }, draft: true });
    expect(renamed.slug).toBe("winter-gala");
  });

  it("keeps one typed by hand", async () => {
    const draft = await as.create({
      collection: "events",
      data: { ...fields("Autumn Hackathon"), slug: "hack-2030", _status: "draft" } as Event,
      draft: true,
    });
    expect(draft.slug).toBe("hack-2030");
  });

  it("gets -2, -3 and so on when another Event already has that address", async () => {
    const first = await newDraft("Quantum Night");
    const second = await newDraft("Quantum Night");
    const third = await newDraft("Quantum Night");
    expect([first.slug, second.slug, third.slug]).toEqual(["quantum-night", "quantum-night-2", "quantum-night-3"]);
    const saved = await as.update({ collection: "events", id: second.id, data: { title: "Quantum Night" }, draft: true, autosave: true });
    expect(saved.slug).toBe("quantum-night-2");
  });

  it("keeps its own address when saved again, rather than counting itself as taken", async () => {
    const empty = await as.create({ collection: "events", data: {} as Event, draft: true });
    const typing = (title: string) =>
      as.update({ collection: "events", id: empty.id, data: { ...fields(title) }, draft: true, autosave: true });
    expect((await typing("Solo Talk")).slug).toBe("solo-talk");
    expect((await typing("Solo Talk")).slug).toBe("solo-talk");
  });

  it("is required to publish: a title with no letters or digits to use is refused", async () => {
    const draft = await newDraft("כנס קוונטים");
    await expect(as.update({ collection: "events", id: draft.id, data: { _status: "published" } })).rejects.toThrow(/Web address/);
  });
});
