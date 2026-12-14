/**
 * schema.org structured data (JSON-LD) for search engines: the organization, events and news articles.
 * Check changes with https://search.google.com/test/rich-results or https://validator.schema.org.
 */
import { site } from "@/config/site";
import { isOnline, type EventView } from "@/lib/events";
import type { Post } from "@/content/news";

type Thing = Record<string, unknown>;

/** Renders JSON-LD. `<` is escaped so content can never close the script tag (per the Next.js JSON-LD guide). */
export function JsonLd({ data }: { data: Thing }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }}
    />
  );
}

const abs = (path: string) => new URL(path, site.url).toString();

/** Short reference to the organization, used as an event organizer or article publisher. */
const orgRef = {
  "@type": "Organization",
  "@id": `${site.url}/#organization`,
  name: site.name,
  url: site.url,
  logo: abs("/brand/qubit-il-wordmark-dark.png"),
};

export function organizationSchema(): Thing {
  return {
    ...orgRef,
    alternateName: site.shortName,
    description: site.description,
    email: site.contactEmail,
    sameAs: site.social.map((s) => s.href),
  };
}

/** Times in the event data are Israel local time; returns the UTC offset in force on that date, e.g. "+02:00". */
function israelOffset(date: string): string {
  const name = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", timeZoneName: "longOffset" })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find((p) => p.type === "timeZoneName")?.value;
  return name?.replace("GMT", "") || "+02:00";
}

/** Start and end as ISO dates, with times when the event has them ("17:00–19:30"). */
function eventDates(e: EventView & { date: string }) {
  const [, from, to] = e.time?.match(/^(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/) ?? [];
  if (!from || e.end) return { startDate: e.date, endDate: e.end };
  const at = (t: string) => `${e.date}T${t.padStart(5, "0")}:00${israelOffset(e.date)}`;
  return { startDate: at(from), endDate: to ? at(to) : undefined };
}

/** Events without a date are left out: search engines require a start date. */
export function eventSchema(e: EventView): Thing | null {
  if (!e.date) return null;
  const online = isOnline(e);
  const tba = /to be announced/i.test(e.place);
  const hosted = e.role === "Organizer" || e.role === "Co-host";

  return {
    "@type": "Event",
    name: e.title,
    description: e.subtitle ?? e.body,
    url: abs(`/events/${e.slug}`),
    image: [abs(e.image.src)],
    ...eventDates({ ...e, date: e.date }),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: online ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
    location: online
      ? { "@type": "VirtualLocation", url: e.register ?? abs(`/events/${e.slug}`) }
      : tba
        ? undefined
        : { "@type": "Place", name: e.place, address: e.address ?? e.place },
    ...(hosted && { organizer: orgRef }),
    ...(e.register && e.upcoming && { offers: { "@type": "Offer", url: e.register, availability: "https://schema.org/InStock" } }),
  };
}

export function articleSchema(p: Post): Thing {
  return {
    "@type": "NewsArticle",
    headline: p.title,
    description: p.excerpt,
    url: abs(`/news/${p.slug}`),
    mainEntityOfPage: abs(`/news/${p.slug}`),
    datePublished: p.date,
    ...(p.media.src && { image: [abs(p.media.src)] }),
    author: p.author === site.name ? orgRef : { "@type": "Person", name: p.author },
    publisher: orgRef,
  };
}
