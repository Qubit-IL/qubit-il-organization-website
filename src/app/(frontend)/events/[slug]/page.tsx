import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CopyCode } from "@/components/events/CopyCode";
import { DateBlock, EventCard } from "@/components/events/EventCard";
import { BackLink, Button, Chevron, Container, Section, TextLink, buttonStyles, cx, type } from "@/components/ui/primitives";
import { ArticleTitle, Facts, StatusLabel, SubSection, cardRoles, type Fact } from "@/components/ui/blocks";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { directionsUrl, longDate, relatedEvents, type EventView } from "@/lib/events";
import { getEvent, getEvents } from "@/payload/queries/cached";
import { JsonLd, eventSchema } from "@/lib/structured-data";
import { site } from "@/config/site";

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
  const related = relatedEvents(await getEvents(), event.slug);

  const details: Fact[] = [];
  if (event.organizer) details.push(["Organizer", event.organizer]);
  if (event.role) details.push(["Qubit-IL's role", event.role]);
  if (event.kind) details.push(["Format", event.kind]);
  if (event.invite) details.push(["Access", "By invitation"]);
  const schema = eventSchema(event);
  const directions = directionsUrl(event);

  return (
    <>
      {schema && <JsonLd data={schema} />}
      <Container className="grid gap-10 pb-16 pt-8 sm:pb-20 lg:grid-cols-[5fr_7fr] lg:gap-16">
        {/* Cover and side details. On phones the aside dissolves (`contents`) so the details can follow the main column. */}
        <aside className="contents lg:sticky lg:top-24 lg:block lg:self-start">
          <Image
            src={event.image.src}
            alt={event.image.alt ?? event.title}
            width={event.image.width}
            height={event.image.height}
            priority
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="order-1 h-auto w-full rounded-media bg-surface"
          />
          {details.length > 0 && <Facts layout="inline" items={details} className="order-3 lg:mt-8" />}
        </aside>

        {/* Main column */}
        <div className="order-2 min-w-0">
          <ArticleTitle
            eyebrow={
              <StatusLabel live={event.upcoming}>
                {event.upcoming ? (event.date ? "Upcoming" : "Date to be announced") : "Past event"}
              </StatusLabel>
            }
            title={event.title}
            intro={event.subtitle}
          />

          <div className="mt-8 space-y-5">
            <InfoRow icon={<DateBlock event={event} />} title={longDate(event)} detail={event.time} />
            <InfoRow
              icon={<PinIcon />}
              title={event.place}
              detail={event.address}
              action={directions && <TextLink href={directions} className="mt-1">Open in Google Maps</TextLink>}
            />
          </div>

          <Registration event={event} />

          {event.about && (
            <SubSection id="about" title="About the event" divider>
              <div className={type.prose}>
                <RichText data={event.about} disableContainer />
              </div>
            </SubSection>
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
          {related.map((e) => (
            <EventCard key={e.slug} event={e} size="sm" />
          ))}
        </div>
      </Section>
    </>
  );
}

function InfoRow({ icon, title, detail, action }: { icon: React.ReactNode; title: string; detail?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      {icon}
      <div className="min-w-0">
        <p className="font-semibold text-ink">{title}</p>
        {detail && <p className={type.meta}>{detail}</p>}
        {action}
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
function Registration({ event }: { event: EventView }) {
  let title: string;
  let body: string;
  let action: React.ReactNode = null;

  // A registration link left on a past Event no longer counts: "upcoming" follows the date.
  const open = Boolean(event.register && event.upcoming);
  if (open) {
    title = "Registration is open";
    body = event.registerNote ?? "Save your seat. Places are limited.";
    action = <Button href={event.register!}>Register</Button>;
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
    <div className={cx("mt-8 overflow-hidden border border-line", cardRoles.dense.radius)}>
      <p className={cx("border-b border-line bg-surface px-5 py-3", type.label)}>Registration</p>
      <div className={cx("flex flex-wrap items-center justify-between gap-x-8 gap-y-4", cardRoles.dense.pad)}>
        <div>
          <p className={type.h4}>{title}</p>
          <p className={cx("mt-1", type.small)}>{body}</p>
        </div>
        {action}
      </div>
      {open && event.registrationCode && (
        <div className={cx("flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line", cardRoles.dense.pad)}>
          <p className={cx(type.small, "font-semibold text-ink")}>Registering? Enter the Qubit-IL code on the form:</p>
          <CopyCode code={event.registrationCode} />
        </div>
      )}
    </div>
  );
}

const GALLERY_PREVIEW = 8;

/** Photo grid; long albums show a preview and expand in place (no JavaScript needed). */
function Gallery({ event, photos }: { event: EventView; photos: NonNullable<EventView["gallery"]> }) {
  const photo = ({ src, caption }: (typeof photos)[number], i: number) => (
    <figure key={`${src}-${i}`}>
      <a href={src} target="_blank" rel="noreferrer" className="group relative block aspect-[4/3] overflow-hidden rounded-card bg-surface">
        <Image
          src={src}
          alt={caption ?? `${event.title}, photo ${i + 1}`}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </a>
      {caption && <figcaption className={cx("mt-2", type.meta)}>{caption}</figcaption>}
    </figure>
  );
  const rest = photos.slice(GALLERY_PREVIEW);
  return (
    <Section id="gallery" title="Event gallery" action={<span className={type.meta}>{photos.length} photos</span>}>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{photos.slice(0, GALLERY_PREVIEW).map(photo)}</div>
      {rest.length > 0 && (
        <details className="group/more mt-4">
          <summary className={cx(buttonStyles("ghost"), "cursor-pointer list-none group-open/more:hidden")}>
            Show all {photos.length} photos
            <Chevron className="rotate-90" />
          </summary>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {rest.map((p, i) => photo(p, i + GALLERY_PREVIEW))}
          </div>
        </details>
      )}
    </Section>
  );
}
