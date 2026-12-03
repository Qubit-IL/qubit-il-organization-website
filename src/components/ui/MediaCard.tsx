import type { MediaSpec } from "./Media";
import { Card } from "./blocks";
import { cx, type } from "./primitives";

/** The standard linked card: 16:10 image on top, meta, title, text, and a link label pinned to the bottom. */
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
    <Card href={link.href} media={media} cta={link.label}>
      {meta && <p className={cx("mb-2", type.meta)}>{meta}</p>}
      <h3 className={type.h3}>{title}</h3>
      <p className={cx("mt-2", type.small)}>{body}</p>
    </Card>
  );
}
