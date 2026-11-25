import { Media, type MediaSpec } from "./Media";
import { TextLink } from "./primitives";

/** Image on top (signature corner), title, text, and a CTA pinned to the bottom. */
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
  return (
    <article className="flex flex-col overflow-hidden rounded-card bg-surface shadow-[0_2px_12px_rgba(0,0,0,0.25)]">
      <Media media={media} className="aspect-[16/10]" sizes="(min-width: 768px) 33vw, 100vw" />
      <div className="flex flex-1 flex-col p-6">
        {meta && <p className="mb-2 text-xs text-subtle">{meta}</p>}
        <h3 className="text-lg font-semibold leading-snug">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
        <TextLink href={link.href} className="mt-auto pt-6">
          {link.label}
        </TextLink>
      </div>
    </article>
  );
}
