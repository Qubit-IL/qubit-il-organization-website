import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EventDetail } from "@/components/events/EventDetail";
import { BackLink, Container } from "@/components/ui/primitives";
import { longDate, relatedEvents } from "@/lib/events";
import { getEvent, getEvents } from "@/payload/queries/cached";

export async function generateStaticParams() {
  const slugs = (await getEvents()).map((e) => ({ slug: e.slug }));
  // Cache Components needs at least one; with no Events yet, a placeholder that renders not-found.
  return slugs.length ? slugs : [{ slug: "__none__" }];
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();
  const description = event.subtitle ?? event.body ?? `${longDate(event)} · ${event.place}`;
  return {
    title: event.title,
    description,
    openGraph: { title: event.title, description, images: [event.image.src] },
  };
}

export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <>
      <BackLink href="/events">All events</BackLink>
      <Suspense fallback={<Container className="min-h-[60vh]" aria-hidden />}>
        <EventContent params={params} />
      </Suspense>
    </>
  );
}

async function EventContent({ params }: { params: PageProps<"/events/[slug]">["params"] }) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) notFound();
  return <EventDetail event={event} related={relatedEvents(await getEvents(), event.slug)} />;
}
