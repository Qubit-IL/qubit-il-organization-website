import Link from "next/link";
import { footerColumns, legalLinks, site } from "@/config/site";
import { Button, Container, ExternalIcon } from "@/components/ui/primitives";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-canvas">
      <Container className="grid gap-12 py-14 lg:grid-cols-[1fr_auto]">
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {footerColumns.map((col) => (
            <div key={col.title}>
              <h2 className="mb-4 text-xs font-semibold">{col.title}</h2>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink hover:underline"
                    >
                      {link.label}
                      {link.external && <ExternalIcon />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="max-w-xs">
          <p className="text-xl font-semibold leading-snug">Let&apos;s build Israel&apos;s quantum future</p>
          <Button href="/contact" className="mt-4">
            Contact us
          </Button>
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-3 py-5 text-[11px] text-subtle sm:flex-row sm:items-center sm:justify-between">
          <p>{site.description}</p>
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-ink hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              © {site.name} {site.copyrightYear}
            </li>
          </ul>
        </Container>
      </div>
    </footer>
  );
}
