import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { EventCard } from "@/components/events/EventCard";
import { Button, Section, type } from "@/components/ui/primitives";
import { pastByYear, pastEvents, upcomingEvents } from "@/content/events";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Events",
  description: "Connect with Israel's quantum community through workshops, conferences, delegations and meetups.",
};

export default function EventsPage() {
  return (
    <>
      <PageHeader
        art="ions"
        eyebrow="Events"
        title="Meet the community"
        intro="Connect with Israel's quantum community through workshops, conferences, delegations and meetups."
      />

      <Section
        id="upcoming"
        title="Upcoming events"
        intro="Galas, workshops and meetups coming up next."
        action={<Button href={site.newsletterUrl}>Notify me on all events</Button>}
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {upcomingEvents.map((e) => (
            <EventCard key={e.slug} event={e} />
          ))}
        </div>
      </Section>

      <Section
        id="past"
        tone="surface"
        title="Past events"
        intro={`${pastEvents.length} gatherings since 2024: delegations, panels, summits and community meetups.`}
      >
        <div className="space-y-16">
          {pastByYear().map(([year, items]) => (
            <section key={year} aria-labelledby={`year-${year}`}>
              <div className="mb-6 flex items-baseline gap-4 border-b border-line pb-4">
                <h3 id={`year-${year}`} className={type.h2}>
                  {year}
                </h3>
                <span className={type.meta}>
                  {items.length} {items.length === 1 ? "event" : "events"}
                </span>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {items.map((e) => (
                  <EventCard key={e.slug} event={e} size="sm" />
                ))}
              </div>
            </section>
          ))}
        </div>
      </Section>
    </>
  );
}
