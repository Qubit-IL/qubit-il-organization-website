import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Page width and side gutters. Everything — header, hero, sections, footer — lines up on this. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx(layout.container, className)} {...props} />;
}

export function Chevron({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={cx("h-3 w-3 shrink-0", className)} fill="none">
      <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ExternalIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={cx("h-3 w-3 shrink-0", className)} fill="none">
      <path d="M5 11 11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const isExternal = (href: string) => /^https?:\/\//.test(href);

/*
 * Design skeleton — every page is built from these few pieces, so the rhythm stays consistent.
 * Colors, radii and the font come from /tokens (generated into src/app/tokens.css).
 *
 *   Type scale   display (hero) · h1 (page title) · h2 (section title) · h3 (card title) · h4 (sub-heading)
 *                lead (intro) · body · small · label (small headings above lists) · meta (dates, authors)
 *                Never size text by hand: pick one of these.
 *   Layout       one container (1360px, see `layout.container`) · sections: `layout.section`
 *                inner-page banners: <PageHeader>, fixed height `layout.pageHeader`, optional `art`
 *                section header → content: mt-12 · card grids: gap-6
 *   Shape        cards and buttons: rounded-card (8px) · images and featured panels: rounded-media (16px)
 *   Color        neutral surfaces; the accent is reserved for buttons, links and small labels
 */
export const type = {
  display: "text-balance text-5xl font-semibold leading-[1.05] sm:text-7xl lg:text-[5.25rem]",
  h1: "text-balance text-4xl font-semibold leading-[1.1] sm:text-6xl",
  h2: "text-balance text-3xl font-semibold leading-tight sm:text-[2.5rem]",
  h3: "text-lg font-semibold leading-snug sm:text-xl",
  h4: "text-base font-semibold text-ink",
  lead: "text-pretty text-lg leading-relaxed text-muted",
  body: "leading-relaxed text-muted",
  small: "text-sm leading-relaxed text-muted",
  label: "text-sm font-semibold text-subtle",
  meta: "text-sm text-subtle",
};

export const layout = {
  container: "mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12",
  section: "py-16 sm:py-20",
  /** Inner-page banner height: the same on every page so navigating doesn't make it jump. */
  pageHeader: "min-h-[520px] sm:min-h-[560px]",
};

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

/** Filled (primary) or outlined (ghost) button with a trailing chevron. */
export function Button({ href, children, variant = "primary", className }: ButtonProps) {
  const styles =
    variant === "primary"
      ? "bg-accent text-accent-ink hover:bg-accent-hover"
      : "border border-line-strong text-ink hover:border-ink hover:bg-ink/5";
  const ext = isExternal(href);
  return (
    <Link
      href={href}
      {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cx(
        "group inline-flex items-center gap-2 rounded-card px-5 py-2.5 text-sm font-semibold transition-colors",
        styles,
        className,
      )}
    >
      {children}
      {ext ? <ExternalIcon /> : <Chevron className="transition-transform group-hover:translate-x-0.5" />}
    </Link>
  );
}

/** Accent text link with a chevron ("Learn more >"). */
export function TextLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  const ext = isExternal(href);
  return (
    <Link
      href={href}
      {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cx(
        "group inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-ink",
        className,
      )}
    >
      {children}
      {ext ? <ExternalIcon /> : <Chevron className="transition-transform group-hover:translate-x-0.5" />}
    </Link>
  );
}

/** Small accent label above a title. Use sparingly: page headers and the hero only. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx("text-sm font-semibold text-accent", className)}>{children}</p>;
}

/** Title + intro, with an optional action (button or link) aligned to the right on wide screens. */
export function SectionHeader({
  title,
  intro,
  action,
  id,
  align = "left",
  className,
}: {
  title: string;
  intro?: string;
  action?: ReactNode;
  id?: string;
  align?: "left" | "center";
  className?: string;
}) {
  if (align === "center") {
    return (
      <div className={cx("mx-auto max-w-3xl text-center", className)}>
        <h2 id={id} className={type.h2}>
          {title}
        </h2>
        {intro && <p className={cx("mt-5", type.lead)}>{intro}</p>}
        {action && <div className="mt-8 flex justify-center">{action}</div>}
      </div>
    );
  }
  return (
    <div className={cx("flex flex-wrap items-end justify-between gap-x-10 gap-y-6", className)}>
      <div className="max-w-3xl">
        <h2 id={id} className={type.h2}>
          {title}
        </h2>
        {intro && <p className={cx("mt-4", type.lead)}>{intro}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

/** The standard page section: consistent vertical rhythm, a header, then content. */
export function Section({
  id,
  title,
  intro,
  action,
  align,
  tone = "canvas",
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  align?: "left" | "center";
  tone?: "canvas" | "surface";
  children?: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cx("scroll-mt-20", layout.section, tone === "surface" && "bg-surface")}>
      <Container>
        <SectionHeader id={`${id}-title`} title={title} intro={intro} action={action} align={align} />
        {children && <div className="mt-12">{children}</div>}
      </Container>
    </section>
  );
}
