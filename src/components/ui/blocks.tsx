import Link from "next/link";
import type { ReactNode } from "react";
import { Media, type MediaSpec } from "./Media";
import { Eyebrow, LinkLabel, cx, externalProps, isExternal, type } from "./primitives";

/*
 * Blocks: the parts pages are assembled from, below the level of <Section>.
 * Each one owns its spacing, radius and type, so pages pass content and never restyle them.
 * The rules they encode are written in the design-skeleton comment in primitives.tsx.
 */

/* ── Card ─────────────────────────────────────────────────────────────────────────────── */

export type CardRole = "dense" | "card" | "panel" | "feature";
export type CardTone = "surface" | "canvas" | "highlight" | "highlight-soft" | "dark";

/** Radius and padding go together: bigger blocks get rounder corners and more room. */
export const cardRoles: Record<CardRole, { radius: string; pad: string }> = {
  /** Tight lists, e.g. four past events across. */
  dense: { radius: "rounded-card", pad: "p-5" },
  /** Three or more across in a grid, tiles included. */
  card: { radius: "rounded-card", pad: "p-6" },
  /** One-off blocks, or two across. */
  panel: { radius: "rounded-media", pad: "p-8" },
  /** The dark featured panel. */
  feature: { radius: "rounded-media", pad: "p-8 sm:p-12" },
};

/** Background per tone, and what a linked card does on hover. Colored tones keep their color; the chevron moves. */
const cardTones: Record<CardTone, { bg: string; hover: string }> = {
  surface: { bg: "bg-surface", hover: "hover:bg-surface-2" },
  canvas: { bg: "bg-canvas", hover: "hover:bg-surface-2" },
  highlight: { bg: "theme-highlight bg-highlight", hover: "" },
  "highlight-soft": { bg: "theme-highlight-soft bg-highlight-soft", hover: "" },
  dark: { bg: "theme-dark bg-panel", hover: "" },
};

/** The 16:10 image on top of a card. One ratio everywhere, so card grids line up across pages. */
const cardImage = "aspect-[16/10]";

/**
 * The one card. `role` sets radius and padding (see `cardRoles`); `tone` sets the background
 * (use "canvas" on a surface-toned section). With `href` the whole card is the link.
 *
 * - `media`: a 16:10 image across the top.
 * - `footer` / `cta`: pinned to the bottom, so cards in a row line up. `cta` is the link label
 *   (chevron or external icon, from `href`); `ctaAlign="end"` pushes it right of the footer.
 */
export function Card({
  role = "card",
  tone = "surface",
  href,
  as: Tag = "div",
  id,
  media,
  mediaSizes = "(min-width: 768px) 33vw, 100vw",
  footer,
  cta,
  ctaAlign = "start",
  className,
  children,
}: {
  role?: CardRole;
  tone?: CardTone;
  href?: string;
  as?: "div" | "article" | "li";
  id?: string;
  media?: MediaSpec;
  mediaSizes?: string;
  footer?: ReactNode;
  cta?: string;
  ctaAlign?: "start" | "end";
  className?: string;
  children: ReactNode;
}) {
  const { radius, pad } = cardRoles[role];
  const { bg, hover } = cardTones[tone];
  const classes = cx(
    "flex flex-col overflow-hidden",
    radius,
    bg,
    href && cx("group transition-colors", hover),
    id && "scroll-mt-24",
    className,
  );
  const body = (
    <>
      {media && <Media media={media} rounded="none" className={cardImage} sizes={mediaSizes} />}
      <div className={cx("flex flex-1 flex-col", pad)}>
        {children}
        {(footer || cta) && (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
            {footer}
            {cta && (
              <LinkLabel external={!!href && isExternal(href)} className={ctaAlign === "end" ? "ms-auto" : undefined}>
                {cta}
              </LinkLabel>
            )}
          </div>
        )}
      </div>
    </>
  );
  if (href) {
    const link = (
      <Link href={href} {...externalProps(href)} id={Tag === "li" ? undefined : id} className={classes}>
        {body}
      </Link>
    );
    return Tag === "li" ? <li id={id}>{link}</li> : link;
  }
  return (
    <Tag id={id} className={classes}>
      {body}
    </Tag>
  );
}

/**
 * The dark featured panel: text on the left, a large image on the right, the whole thing one link.
 * Used once per page, above a card grid (latest story, what's new).
 */
export function FeatureCard({
  href,
  title,
  meta,
  body,
  cta,
  media,
  priority,
}: {
  href: string;
  title: string;
  meta?: string;
  body: string;
  cta: string;
  media: MediaSpec;
  priority?: boolean;
}) {
  return (
    <Link href={href} {...externalProps(href)} className={cx("group grid overflow-hidden lg:grid-cols-[5fr_7fr]", cardRoles.feature.radius)}>
      <div className={cx("theme-dark flex flex-col justify-center bg-panel", cardRoles.feature.pad)}>
        {meta && <p className={cx("mb-3", type.meta)}>{meta}</p>}
        <h3 className={type.h2}>{title}</h3>
        <p className={cx("mt-4", type.body)}>{body}</p>
        <LinkLabel external={isExternal(href)} className="pt-8">
          {cta}
        </LinkLabel>
      </div>
      <Media media={media} rounded="none" priority={priority} className="min-h-64 lg:min-h-[440px]" sizes="(min-width: 1024px) 58vw, 100vw" />
    </Link>
  );
}

/* ── Facts ────────────────────────────────────────────────────────────────────────────── */

export type Fact = readonly [label: string, value: ReactNode];

const rowCols: Record<number, string> = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

/**
 * A label/value list.
 * - `layout`: "row" spreads facts across between hairlines (specs); "stack" lists them with dividers
 *   (inside a panel); "inline" puts label and value on one line (a compact sidebar).
 * - `kind`: "stat" is a small label over a bold value; "definition" is a heading over a description.
 */
export function Facts({
  items,
  layout = "stack",
  kind = "stat",
  className,
}: {
  items: readonly Fact[];
  layout?: "row" | "stack" | "inline";
  kind?: "stat" | "definition";
  className?: string;
}) {
  if (layout === "inline") {
    return (
      <dl className={cx("divide-y divide-line border-y border-line", className)}>
        {items.map(([k, v]) => (
          <div key={k} className="flex items-baseline justify-between gap-6 py-3">
            <dt className={type.label}>{k}</dt>
            <dd className={cx(type.small, "font-semibold text-ink")}>{v}</dd>
          </div>
        ))}
      </dl>
    );
  }
  const dt = kind === "stat" ? type.label : type.h4;
  const dd = kind === "stat" ? cx("mt-1", type.stat) : cx("mt-2", type.small);
  return (
    <dl
      className={cx(
        layout === "row"
          ? cx("grid grid-cols-2 gap-6 border-y border-line py-6", rowCols[items.length] ?? "lg:grid-cols-4")
          : "divide-y divide-line",
        className,
      )}
    >
      {items.map(([k, v]) => (
        <div key={k} className={layout === "stack" ? "py-6" : undefined}>
          <dt className={dt}>{k}</dt>
          <dd className={dd}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * A large image beside a panel of facts. On wide screens the image fills the row's height
 * (at least 440px, the same as <FeatureCard>); on phones it is 16:10 above the panel.
 */
export function MediaPanel({
  media,
  items,
  kind = "stat",
  sizes = "(min-width: 1024px) 60vw, 100vw",
}: {
  media: MediaSpec;
  items: readonly Fact[];
  kind?: "stat" | "definition";
  sizes?: string;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
      <Media media={media} className="aspect-[16/10] lg:aspect-auto lg:min-h-[440px]" sizes={sizes} />
      <div className={cx("grid content-center bg-surface px-8 py-2", cardRoles.panel.radius)}>
        <Facts items={items} kind={kind} />
      </div>
    </div>
  );
}

/* ── Inside a section ─────────────────────────────────────────────────────────────────── */

/**
 * A titled block inside a <Section>: h3 title, optional short aside on the right, then content.
 * Sub-sections are 16 apart (`mt-16`, none when first); `divider` adds a hairline between them
 * (not above the first, which already sits under the section header).
 */
export function SubSection({
  id,
  title,
  aside,
  divider,
  children,
}: {
  id?: string;
  title: string;
  aside?: ReactNode;
  divider?: boolean;
  children: ReactNode;
}) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <section
      id={id}
      aria-labelledby={titleId}
      className={cx("mt-16 scroll-mt-24 first:mt-0", divider && "border-t border-line pt-12 first:border-t-0 first:pt-0")}
    >
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
        <h3 id={titleId} className={type.h3}>
          {title}
        </h3>
        {aside && <p className={type.small}>{aside}</p>}
      </div>
      {children}
    </section>
  );
}

/* ── Small parts ──────────────────────────────────────────────────────────────────────── */

/** An outlined chip: a format, sector or key fact. `sm` inside cards, `md` on its own. */
export function Tag({ size = "md", className, children }: { size?: "sm" | "md"; className?: string; children: ReactNode }) {
  return (
    <span
      className={cx(
        "inline-flex whitespace-nowrap rounded-card border border-line font-semibold text-muted",
        size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A status line ("Upcoming", "Applications open"). `live` adds the accent color and a pulsing dot. */
export function StatusLabel({ live, className, children }: { live?: boolean; className?: string; children: ReactNode }) {
  return (
    <span className={cx("inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold", live ? "text-accent" : "text-subtle", className)}>
      {live && <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent" />}
      {children}
    </span>
  );
}

/** A list with quiet dash markers (the same marker `type.prose` uses for its lists). */
export function DashList({ items, className }: { items: readonly ReactNode[]; className?: string }) {
  return (
    <ul className={cx("list-dash space-y-3", type.body, className)}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

/* ── Detail pages ─────────────────────────────────────────────────────────────────────── */

/**
 * The title block of a detail page (news post, event), below its <BackLink>.
 * Same order and spacing as <PageHeader>: eyebrow, H1, intro, then a meta line.
 */
export function ArticleTitle({
  eyebrow,
  title,
  intro,
  meta,
  className,
}: {
  eyebrow?: ReactNode;
  title: string;
  intro?: string;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      {eyebrow && <div className="mb-4">{typeof eyebrow === "string" ? <Eyebrow>{eyebrow}</Eyebrow> : eyebrow}</div>}
      <h1 className={cx("max-w-4xl", type.h1)}>{title}</h1>
      {intro && <p className={cx("mt-6 max-w-2xl", type.lead)}>{intro}</p>}
      {meta && <div className={cx("mt-6", type.meta)}>{meta}</div>}
    </div>
  );
}
