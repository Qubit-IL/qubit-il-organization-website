import Link from "next/link";
import { Media } from "@/components/ui/Media";
import { Chevron, cx, type } from "@/components/ui/primitives";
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
      <span className={cx("font-semibold leading-none", event.date ? "text-2xl" : "text-base")}>{day}</span>
      <span className="mt-1 font-mono text-xs uppercase text-subtle">{month}</span>
    </div>
  );
}

/**
 * The event card, used everywhere events are listed so any number of them lays out the same way.
 * The whole card links to the event's page. `size="sm"` is the denser past-events card: no summary,
 * and a canvas background because it sits on a surface-toned section.
 */
export function EventCard({ event, size = "md" }: { event: EventItem; size?: "md" | "sm" }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className={cx(
        "group flex flex-col overflow-hidden rounded-card transition-colors",
        size === "md" ? "bg-surface hover:bg-surface-2" : "bg-canvas hover:bg-surface-2",
      )}
    >
      <Media
        media={{ src: event.image.src, alt: event.title }}
        rounded="none"
        className="aspect-[16/9]"
        sizes={size === "md" ? "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"}
      />
      <div className={cx("flex flex-1 flex-col", size === "md" ? "p-6" : "p-5")}>
        <div className="flex gap-4">
          <DateBlock event={event} />
          <div className="min-w-0">
            <h3 className={size === "md" ? type.h3 : type.h4}>{event.title}</h3>
            <p className={cx("mt-1", type.meta)}>{event.date ? `${dateLabel(event)} · ${event.place}` : event.place}</p>
          </div>
        </div>
        {size === "md" && event.body && <p className={cx("mt-4", type.small)}>{event.body}</p>}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          {event.kind ? (
            <span className="rounded-card border border-line px-2.5 py-1 text-xs font-semibold text-muted">{event.kind}</span>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
            {event.gallery ? "Photos & details" : "Details"}
            <Chevron className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
