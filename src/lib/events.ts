import type { Event } from "@/payload-types";

/** Events happen in Israel: "today" and an Event's day are counted in Israel time. */
const TIME_ZONE = "Asia/Jerusalem";

const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" });

/**
 * The calendar day ("2026-12-14") of a stored date, in Israel. Payload stores a picked day as a moment in
 * time (the seed uses noon UTC, the date picker local midnight); both fall on the same Israeli day.
 */
export function israelDay(value: string | Date): string {
  return isoDay.format(typeof value === "string" ? new Date(value) : value);
}

/** Upcoming until the end of the Event's last day in Israel. An Event whose date is to be announced is upcoming. */
export function isUpcoming(event: { date?: string | null; end?: string | null }, now: Date): boolean {
  if (!event.date) return true;
  return israelDay(event.end || event.date) >= israelDay(now);
}

export type EventImage = { src: string; width: number; height: number; alt?: string };

/** An Event as the site shows it. Dates are calendar days ("2026-12-14"). */
export type EventView = {
  slug: string;
  title: string;
  /** One-line summary under the title. */
  subtitle?: string;
  /** Start day. Absent when the date is still to be announced. */
  date?: string;
  /** Last day of a multi-day Event. */
  end?: string;
  /** Local time, e.g. "17:00–19:30". */
  time?: string;
  place: string;
  /** Street address or city, shown under the place. */
  address?: string;
  kind?: string;
  /** Qubit-IL's part in the event: Organizer, Co-host, Partner, Speaker… */
  role?: string;
  image: EventImage;
  /** Short summary, used on cards. */
  body?: string;
  /** The About text, as Payload's rich-text editor stores it. */
  about?: NonNullable<Event["about"]>;
  register?: string;
  registerNote?: string;
  registrationCode?: string;
  organizer?: string;
  invite?: boolean;
  links?: { label: string; href: string }[];
  gallery?: (EventImage & { caption?: string })[];
  upcoming: boolean;
  legacyId?: string;
};

export const upcomingOf = (events: EventView[]) => events.filter((e) => e.upcoming);
export const pastOf = (events: EventView[]) => events.filter((e) => !e.upcoming);

/** Up to `count` other events: upcoming ones first, then the closest in the list. */
export function relatedEvents(events: EventView[], slug: string, count = 3): EventView[] {
  const i = events.findIndex((e) => e.slug === slug);
  const others = events
    .map((e, j) => ({ e, distance: Math.abs(j - i) }))
    .filter(({ e }) => e.slug !== slug)
    .sort((a, b) => Number(b.e.upcoming) - Number(a.e.upcoming) || a.distance - b.distance);
  return others.slice(0, count).map(({ e }) => e);
}

/** Past events grouped by year, newest year first. */
export function pastByYear(events: EventView[]): [year: string, items: EventView[]][] {
  const groups = new Map<string, EventView[]>();
  for (const e of pastOf(events)) {
    const y = e.date?.slice(0, 4) ?? "Undated";
    groups.set(y, [...(groups.get(y) ?? []), e]);
  }
  return [...groups.entries()];
}

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** Day and month for the date block ("14", "Dec"), or "TBD". */
export function dateParts(e: EventView): { day: string; month: string } {
  if (!e.date) return { day: "TBD", month: "Date" };
  return { day: fmt(e.date, { day: "numeric" }), month: fmt(e.date, { month: "short" }) };
}

/** Full date label, e.g. "Nov 2–4, 2026" or "Date to be announced". */
export function dateLabel(e: EventView): string {
  if (!e.date) return "Date to be announced";
  if (!e.end) return fmt(e.date, { month: "short", day: "numeric", year: "numeric" });
  const sameMonth = e.date.slice(0, 7) === e.end.slice(0, 7);
  const start = fmt(e.date, { month: "short", day: "numeric" });
  const end = fmt(e.end, sameMonth ? { day: "numeric" } : { month: "short", day: "numeric" });
  return `${start}–${end}, ${e.end.slice(0, 4)}`;
}

/** Long date for the event page, e.g. "Monday, December 14, 2026" or "Sunday, November 2 – Wednesday, November 4, 2026". */
export function longDate(e: EventView): string {
  if (!e.date) return "Date to be announced";
  const opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" };
  if (!e.end) return `${fmt(e.date, opts)}, ${e.date.slice(0, 4)}`;
  return `${fmt(e.date, opts)} – ${fmt(e.end, opts)}, ${e.end.slice(0, 4)}`;
}

export const isOnline = (e: EventView) => /^online/i.test(e.place);

/** Google Maps link for events with a street address. */
export function directionsUrl(e: EventView): string | null {
  if (!e.address || isOnline(e)) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.place}, ${e.address}`)}`;
}
