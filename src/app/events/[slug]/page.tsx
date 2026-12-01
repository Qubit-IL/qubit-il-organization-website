import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { DateBlock, EventCard } from "@/components/events/EventCard";
import { Button, Chevron, Container, Section, TextLink, cx, layout, type } from "@/components/ui/primitives";
import { events, getEvent, longDate, relatedEvents, type Block, type EventItem } from "@/content/events";
import { site } from "@/config/site";

export function generateStaticParams() {
  return events.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = getEvent(slug);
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
      <Container className="pt-14 sm:pt-20">
        <TextLink href="/events" className="[&>svg]:order-first [&>svg]:rotate-180">
          All events
        </TextLink>
      </Container>
      <Suspense fallback={<Container className="min-h-[60vh]" aria-hidden />}>
        <EventContent params={params} />
      </Suspense>
    </>
  );
}

async function EventContent({ params }: { params: PageProps<"/events/[slug]">["params"] }) {
  const { slug } = await params;
  const event = getEvent(slug);
  if (!event) notFound();

  return (
    <>
      <Container className="grid gap-10 pb-16 pt-8 sm:pb-20 lg:grid-cols-[5fr_7fr] lg:gap-16">
        {/* Cover and side details. On phones the aside dissolves (`contents`) so the details can follow the main column. */}
        <aside className="contents lg:sticky lg:top-24 lg:block lg:self-start">
          <Image
            src={event.image.src}
            alt={event.title}
            width={event.image.width}
            height={event.image.height}
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="order-1 h-auto w-full rounded-media bg-surface"
          />
          <dl className="order-3 divide-y divide-line border-y border-line lg:mt-8">
            {event.role && <SideRow label="Qubit-IL's role">{event.role}</SideRow>}
            {event.kind && <SideRow label="Format">{event.kind}</SideRow>}
            {event.invite && <SideRow label="Access">By invitation</SideRow>}
          </dl>
        </aside>

        {/* Main column */}
        <div className="order-2 min-w-0">
          <Status event={event} />
          <h1 className={cx("mt-4", type.h1)}>{event.title}</h1>
          {event.subtitle && <p className={cx("mt-4", type.lead)}>{event.subtitle}</p>}

          <div className="mt-8 space-y-5">
            <InfoRow icon={<DateBlock event={event} />} title={longDate(event)} detail={event.time} />
            <InfoRow icon={<PinIcon />} title={event.place} detail={event.address} />
          </div>

          <Registration event={event} />

          {event.about && (
            <section aria-labelledby="about-title" className="mt-12">
              <h2 id="about-title" className={cx("border-b border-line pb-3", type.label)}>
                About the event
              </h2>
              <div className="mt-6 space-y-4">
                {event.about.map((block, i) => (
                  <AboutBlock key={i} block={block} />
                ))}
              </div>
            </section>
          )}

          {event.links && (
            <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
              {event.links.map((l) => (
                <li key={l.href}>
                  <TextLink href={l.href}>{l.label}</TextLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>

      {event.gallery && <Gallery event={event} photos={event.gallery} />}

      <Section id="more" tone="surface" title="More events" action={<TextLink href="/events">All events</TextLink>}>
        <div className="grid gap-6 md:grid-cols-3">
          {relatedEvents(event.slug).map((e) => (
            <EventCard key={e.slug} event={e} size="sm" />
          ))}
        </div>
      </Section>
    </>
  );
}

function SideRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-6 py-3">
      <dt className={type.label}>{label}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  );
}

/** Small status label above the title. */
function Status({ event }: { event: EventItem }) {
  const label = event.upcoming ? (event.date ? "Upcoming" : "Date to be announced") : "Past event";
  return (
    <p className={cx("inline-flex items-center gap-2 text-sm font-semibold", event.upcoming ? "text-accent" : "text-subtle")}>
      {event.upcoming && <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent" />}
      {label}
    </p>
  );
}

function InfoRow({ icon, title, detail }: { icon: React.ReactNode; title: string; detail?: string }) {
  return (
    <div className="flex items-center gap-4">
      {icon}
      <div className="min-w-0">
        <p className="font-semibold text-ink">{title}</p>
        {detail && <p className={type.meta}>{detail}</p>}
      </div>
    </div>
  );
}

function PinIcon() {
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-card border border-line-strong text-subtle">
      <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21Z" strokeLinejoin="round" />
        <circle cx="12" cy="10" r="2.3" />
      </svg>
    </span>
  );
}

/** The registration card: what a visitor can do about this event right now. */
function Registration({ event }: { event: EventItem }) {
  let title: string;
  let body: string;
  let action: React.ReactNode = null;

  if (event.register) {
    title = "Registration is open";
    body = "Save your seat. Places are limited.";
    action = <Button href={event.register}>Register</Button>;
  } else if (event.upcoming && event.invite) {
    title = "By invitation";
    body = "This is a closed event. Membership and invitations are handled by the Qubit-IL team.";
    action = <Button href="/contact" variant="ghost">Contact us</Button>;
  } else if (event.upcoming) {
    title = event.date ? "Registration opens soon" : "Date to be announced";
    body = "We announce dates and open registration in our weekly newsletter.";
    action = <Button href={site.newsletterUrl}>Notify me</Button>;
  } else {
    title = "This event has ended";
    body = event.gallery ? "Browse the photos below, or see what's coming up next." : "See what's coming up next.";
    action = (
      <Button href="/events#upcoming" variant="ghost">
        Upcoming events
      </Button>
    );
  }

  return (
    <div className="mt-10 overflow-hidden rounded-card border border-line">
      <p className={cx("border-b border-line bg-surface px-5 py-3", type.label)}>Registration</p>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 p-5">
        <div>
          <p className={type.h4}>{title}</p>
          <p className={cx("mt-1", type.small)}>{body}</p>
        </div>
        {action}
      </div>
    </div>
  );
}

function AboutBlock({ block }: { block: Block }) {
  if (typeof block === "string") return <p className={cx("text-lg", type.body)}>{block}</p>;
  if ("heading" in block) return <h3 className={cx("pt-4", type.h4)}>{block.heading}</h3>;
  return (
    <ul className="space-y-2">
      {block.list.map((item) => (
        <li
          key={item}
          className={cx("relative ps-5 before:absolute before:start-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-line-strong", type.body)}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

const GALLERY_PREVIEW = 8;

/** Photo grid; long albums show a preview and expand in place (no JavaScript needed). */
function Gallery({ event, photos }: { event: EventItem; photos: string[] }) {
  const photo = (src: string, i: number) => (
    <a key={src} href={src} target="_blank" rel="noreferrer" className="group relative block aspect-[4/3] overflow-hidden rounded-card bg-surface">
      <Image
        src={src}
        alt={`${event.title}, photo ${i + 1}`}
        fill
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </a>
  );
  const rest = photos.slice(GALLERY_PREVIEW);
  return (
    <section id="gallery" aria-labelledby="gallery-title" className={cx("scroll-mt-20", layout.section)}>
      <Container>
        <div className="mb-8 flex items-baseline justify-between gap-6">
          <h2 id="gallery-title" className={type.h2}>
            Event gallery
          </h2>
          <span className={type.meta}>{photos.length} photos</span>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{photos.slice(0, GALLERY_PREVIEW).map(photo)}</div>
        {rest.length > 0 && (
          <details className="group/more mt-4">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-card border border-line-strong px-5 py-2.5 text-sm font-semibold hover:border-ink group-open/more:hidden">
              Show all {photos.length} photos
              <Chevron className="rotate-90" />
            </summary>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {rest.map((src, i) => photo(src, i + GALLERY_PREVIEW))}
            </div>
          </details>
        )}
      </Container>
    </section>
  );
}
