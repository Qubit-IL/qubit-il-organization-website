import { Card, Tag } from "@/components/ui/blocks";
import { cx, type } from "@/components/ui/primitives";
import { dateLabel, dateParts, type EventItem } from "@/content/events";

/** Calendar-style date: big day number over a short month. */
export function DateBlock({ event, className }: { event: EventItem; className?: string }) {
  const { day, month } = dateParts(event);
  return (
    <div
      className={cx(
        "flex w-14 shrink-0 flex-col items-center self-start rounded-card border border-line-strong py-1.5 text-center",
        className,
      )}
    >
      {/* A calendar glyph, sized as one unit: its own scale, not the text scale. */}
      <span className={cx("font-semibold leading-none", event.date ? "text-2xl" : "text-base")}>{day}</span>
      <span className="mt-1 font-mono text-xs uppercase text-subtle">{month}</span>
    </div>
  );
}

/**
 * The event card, used everywhere events are listed so any number of them lays out the same way.
 * The whole card links to the event's page. `size="sm"` is the denser past-events card (`dense` role):
 * no summary, and a canvas background because it sits on a surface-toned section.
 */
export function EventCard({ event, size = "md" }: { event: EventItem; size?: "md" | "sm" }) {
  const md = size === "md";
  return (
    <Card
      href={`/events/${event.slug}`}
      role={md ? "card" : "dense"}
      tone={md ? "surface" : "canvas"}
      media={{ src: event.image.src, alt: event.title }}
      mediaSizes={md ? "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"}
      footer={event.kind && <Tag size="sm">{event.kind}</Tag>}
      cta={event.gallery ? "Photos & details" : "Details"}
      ctaAlign="end"
    >
      <div className="flex gap-4">
        <DateBlock event={event} />
        <div className="min-w-0">
          <h3 className={md ? type.h3 : type.h4}>{event.title}</h3>
          <p className={cx("mt-1", type.meta)}>{event.date ? `${dateLabel(event)} · ${event.place}` : event.place}</p>
        </div>
      </div>
      {md && event.body && <p className={cx("mt-4", type.small)}>{event.body}</p>}
    </Card>
  );
}
