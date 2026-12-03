import { LineArt } from "@/components/art/LineArt";
import type { ArtKey } from "@/components/art/models";
import { Container, Eyebrow, cx, layout, type } from "./primitives";

/**
 * Top banner for inner pages: eyebrow, H1 and intro over a soft glow, with an optional quantum
 * illustration (`art`).
 *
 * - Height is the same on every page (`layout.pageHeader`), with the text centered in it, so moving
 *   between pages doesn't make the banner jump. Only a title too long to fit makes it grow.
 * - The illustration is deliberately oversized (min(1000px, 75vw) square) and anchored past the
 *   bottom-right corner, so the section crops it. Its left edge fades out under the text.
 *   Hidden below md, where it would sit behind the text.
 */
export function PageHeader({
  eyebrow,
  title,
  intro,
  art,
  action,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  art?: ArtKey;
  /** A button under the intro, for pages that are only a header (the 404 page). */
  action?: React.ReactNode;
}) {
  return (
    <section className={cx("relative isolate flex items-center overflow-hidden border-b border-line", layout.pageHeader)}>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_0%,var(--color-glow-start),transparent_55%),radial-gradient(ellipse_at_90%_100%,var(--color-glow-end),transparent_50%)]"
      />
      {art && (
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-0 right-0 -z-10 hidden aspect-square w-[min(1000px,75vw)] translate-x-[30%] translate-y-[28%] [mask-image:linear-gradient(to_right,transparent,#000_30%)] md:block"
        >
          <LineArt art={art} />
        </div>
      )}
      <Container className="py-10 sm:py-16">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h1 className={cx("max-w-4xl", type.h1)}>{title}</h1>
        {intro && <p className={cx("mt-6 max-w-2xl", type.lead)}>{intro}</p>}
        {action && <div className="mt-8">{action}</div>}
      </Container>
    </section>
  );
}

/** Two-column block: heading on the left, content on the right. Used for anchored sub-sections. */
export function SplitSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cx("scroll-mt-20 border-b border-line", layout.section)}>
      <Container className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <h2 className={type.h2}>{title}</h2>
        <div className={type.body}>{children}</div>
      </Container>
    </section>
  );
}
