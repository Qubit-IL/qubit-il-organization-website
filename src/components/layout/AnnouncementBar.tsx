import Link from "next/link";
import { announcement } from "@/config/site";
import { Chevron, Container, cx, externalProps, type } from "@/components/ui/primitives";

/** A one-line bar above the header that advertises an event. It scrolls away; the header stays. */
export function AnnouncementBar() {
  if (!announcement) return null;
  const { label, text, short, link } = announcement;
  return (
    <aside aria-label="Announcement" className="border-b border-line bg-surface">
      <Container>
        <Link
          href={link.href}
          {...externalProps(link.href)}
          className="group flex min-h-10 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 py-2 text-center text-sm"
        >
          <span className={cx(type.label, "hidden md:inline")}>{label}</span>
          <span className="hidden text-ink md:inline">{text}</span>
          <span className="text-ink md:hidden">{short}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-accent group-hover:underline">
            {link.label}
            <Chevron />
          </span>
        </Link>
      </Container>
    </aside>
  );
}
