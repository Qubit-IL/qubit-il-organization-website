import type { Payload } from "payload";
import type { Event, Media } from "@/payload-types";
import { israelDay, isUpcoming, type EventImage, type EventView } from "@/lib/events";
import { actAs, type ActingUser } from "../access/act-as";
import type { Person } from "../access/can";
import { canPreview } from "../collections/Events";

/** Null when the image is gone (its Media was deleted). */
function toImage(media: Event["image"] | undefined, fallbackAlt: string): EventImage | null {
  const m = media as Media | null | undefined;
  if (!m || typeof m !== "object" || !m.url) return null;
  return { src: m.url, width: m.width ?? 1600, height: m.height ?? 900, alt: m.alt || fallbackAlt };
}

const optional = <T,>(value: T | null | undefined) => (value === null || value === "" ? undefined : value);

/** Null when the main image is gone, so the Event is left out rather than crash the page. */
function toView(e: Event, now: Date): EventView | null {
  const image = toImage(e.image, e.title);
  if (!image) return null;
  const date = e.date ? israelDay(e.date) : undefined;
  const end = e.end ? israelDay(e.end) : undefined;
  // Photos whose image was deleted are left out; a gallery with none left isn't shown.
  const gallery = (e.gallery ?? []).flatMap(({ image, caption }) => {
    const photo = toImage(image, e.title);
    return photo ? [{ ...photo, caption: optional(caption) }] : [];
  });
  return {
    slug: e.slug,
    title: e.title,
    subtitle: optional(e.subtitle),
    date,
    end,
    time: optional(e.time),
    place: e.place,
    address: optional(e.address),
    kind: optional(e.kind),
    role: optional(e.role),
    image,
    body: optional(e.summary),
    about: optional(e.about),
    register: optional(e.registrationLink),
    registerNote: optional(e.registrationNote),
    registrationCode: optional(e.registrationCode),
    organizer: optional(e.organizer),
    invite: e.invitationOnly || undefined,
    links: e.links?.length ? e.links.map(({ label, href }) => ({ label, href })) : undefined,
    gallery: gallery.length ? gallery : undefined,
    upcoming: isUpcoming({ date: e.date, end: e.end }, now),
    legacyId: optional(e.legacyId),
  };
}

/**
 * Every published Event, as the site lists them: upcoming first (latest date first, then those whose date
 * is to be announced), then past ones, newest first. A public read of published records, so it skips access checks.
 */
export async function findPublishedEvents(payload: Payload, now = new Date()): Promise<EventView[]> {
  const { docs } = await payload.find({
    collection: "events",
    where: { _status: { equals: "published" } },
    sort: "-date",
    depth: 1,
    limit: 0,
    pagination: false,
  });
  const views = docs.flatMap((doc) => toView(doc, now) ?? []);
  // Newest start first; on the same start day, the one that ends first.
  const byDateDesc = (a: EventView, b: EventView) =>
    (b.date ?? "").localeCompare(a.date ?? "") || (a.end ?? a.date ?? "").localeCompare(b.end ?? b.date ?? "");
  const dated = (e: EventView) => Boolean(e.date);
  const upcoming = views.filter((e) => e.upcoming);
  return [
    ...upcoming.filter(dated).sort(byDateDesc),
    ...upcoming.filter((e) => !dated(e)),
    ...views.filter((e) => !e.upcoming).sort(byDateDesc),
  ];
}

/** What Preview shows: the draft as its page would look, or what it still lacks before it can have a page. */
export type EventPreview = { event: EventView } | { missing: "image" };

/**
 * The Event's latest draft, as its page would show it, for Preview. Null unless the person can edit this Event,
 * so the preview page shows nothing to anyone else, and no link to it works on its own.
 */
export async function findEventPreview(payload: Payload, user: ActingUser | null, id: number | string): Promise<EventPreview | null> {
  if (!user) return null;
  // Event ids are numbers; anything else names no Event.
  const eventId = Number(id);
  if (!Number.isInteger(eventId)) return null;
  const doc = await actAs(payload, user)
    .findByID({ collection: "events", id: eventId, draft: true, depth: 1, disableErrors: true })
    .catch(() => null);
  if (!doc || !canPreview(user as Person, doc as unknown as Record<string, unknown>)) return null;
  const event = toView(doc, new Date());
  return event ? { event } : { missing: "image" };
}
