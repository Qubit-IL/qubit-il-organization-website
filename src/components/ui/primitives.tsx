import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cx(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cx("mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-12", className)} {...props} />;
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

type ButtonProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
};

/** Light-blue filled button with a trailing chevron (the original's primary CTA). */
export function Button({ href, children, variant = "primary", className }: ButtonProps) {
  const styles =
    variant === "primary"
      ? "bg-accent text-accent-ink hover:bg-accent-hover"
      : "border border-ink/40 text-ink hover:border-ink hover:bg-ink/5";
  const ext = isExternal(href);
  return (
    <Link
      href={href}
      {...(ext ? { target: "_blank", rel: "noreferrer" } : {})}
      className={cx(
        "inline-flex items-center gap-2 rounded-[3px] px-3.5 py-2 text-sm font-semibold transition-colors",
        styles,
        className,
      )}
    >
      {children}
      <Chevron />
    </Link>
  );
}

/** Small accent text link with chevron ("Learn more >"). */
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
      <Chevron className="transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("text-xs font-semibold uppercase tracking-[0.12em] text-accent", className)}>{children}</p>
  );
}

/** Eyebrow + title + intro paragraph, used at the top of most sections. */
export function SectionHeader({
  eyebrow,
  title,
  intro,
  align = "left",
  as: Heading = "h2",
  className,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cx(align === "center" ? "mx-auto max-w-4xl text-center" : "max-w-3xl", className)}>
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <Heading className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
        {title}
      </Heading>
      {intro && <p className="mt-4 text-pretty text-base leading-relaxed text-muted sm:text-lg">{intro}</p>}
      {children && <div className="mt-6">{children}</div>}
    </div>
  );
}
