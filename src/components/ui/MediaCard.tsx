import Link from "next/link";
import { Media, type MediaSpec } from "./Media";
import { Chevron, ExternalIcon, cx, type } from "./primitives";

/** The one card used across the site: image on top, meta, title, text, and a link label pinned to the bottom. */
export function MediaCard({
  title,
  body,
  link,
  media,
  meta,
}: {
  title: string;
  body: string;
  link: { label: string; href: string };
  media: MediaSpec;
  meta?: string;
}) {
  const ext = /^https?:\/\//.test(link.href);
  return (
    <Link
      href={link.href}
      {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group flex flex-col overflow-hidden rounded-card bg-surface transition-colors hover:bg-surface-2"
    >
      <Media media={media} rounded="none" className="aspect-[16/10]" sizes="(min-width: 768px) 33vw, 100vw" />
      <div className="flex flex-1 flex-col p-6">
        {meta && <p className="mb-2 text-sm text-subtle">{meta}</p>}
        <h3 className={type.h3}>{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-accent">
          {link.label}
          {ext ? (
            <ExternalIcon />
          ) : (
            <Chevron className={cx("transition-transform group-hover:translate-x-0.5")} />
          )}
        </span>
      </div>
    </Link>
  );
}
