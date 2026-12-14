import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { EventCard } from "@/components/events/EventCard";
import { Button, Section } from "@/components/ui/primitives";
import { SubSection } from "@/components/ui/blocks";
import { pastByYear, pastOf, upcomingOf } from "@/lib/events";
import { getEvents } from "@/payload/queries/cached";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Events",
  description: "Connect with Israel's quantum community through workshops, conferences, delegations and meetups.",
};

export default async function EventsPage() {
  const events = await getEvents();
  const upcomingEvents = upcomingOf(events);
  const pastEvents = pastOf(events);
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
        {pastByYear(events).map(([year, items]) => (
          <SubSection
            key={year}
            id={`year-${year}`}
            title={year}
            aside={`${items.length} ${items.length === 1 ? "event" : "events"}`}
            divider
          >
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((e) => (
                <EventCard key={e.slug} event={e} size="sm" />
              ))}
            </div>
          </SubSection>
        ))}
      </Section>
    </>
  );
}
