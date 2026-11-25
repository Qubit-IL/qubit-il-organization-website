"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { headerCta, mainNav, site, type NavGroup, type NavItem } from "@/config/site";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { cx } from "@/components/ui/primitives";

const isGroup = (item: NavItem): item is NavGroup => "columns" in item;

function Caret({ open }: { open: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 12 12" className={cx("h-2.5 w-2.5 transition-transform", open && "rotate-180")}>
      <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Header() {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  // Close desktop dropdowns on outside click / Escape.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-header/95 backdrop-blur">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink"
      >
        Skip to main content
      </a>
      <div ref={navRef} className="mx-auto flex h-14 max-w-[1440px] items-center gap-6 px-5 sm:px-8 lg:px-12">
        <Link href="/" onClick={closeAll} className="flex items-center gap-3" aria-label={`${site.name} home`}>
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden h-full lg:block">
          <ul className="flex h-full items-center gap-1">
            {mainNav.map((item) =>
              isGroup(item) ? (
                <li key={item.label} className="relative h-full">
                  <button
                    type="button"
                    aria-expanded={openMenu === item.label}
                    aria-controls={`menu-${item.label}`}
                    onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                    className={cx(
                      "flex h-full items-center gap-1.5 px-3 text-[13px] text-ink/90 hover:text-ink",
                      openMenu === item.label && "text-ink underline decoration-accent decoration-2 underline-offset-[18px]",
                    )}
                  >
                    {item.label}
                    <Caret open={openMenu === item.label} />
                  </button>
                  {openMenu === item.label && (
                    <div
                      id={`menu-${item.label}`}
                      className="absolute left-0 top-full flex min-w-64 gap-10 rounded-b-card border border-t-0 border-line bg-menu p-6 shadow-2xl"
                    >
                      {item.columns.map((col) => (
                        <div key={col.title} className="min-w-44">
                          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-subtle">
                            {col.title}
                          </p>
                          <ul className="space-y-2.5">
                            {col.links.map((link) => (
                              <li key={link.href}>
                                <Link
                                  href={link.href}
                                  onClick={closeAll}
                                  {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                                  className="text-sm text-ink/90 hover:text-accent"
                                >
                                  {link.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              ) : (
                <li key={item.label}>
                  <Link href={item.href} onClick={closeAll} className="px-3 text-[13px] text-ink/90 hover:text-ink">
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link
            href={headerCta.href}
            onClick={closeAll}
            className="hidden rounded-[3px] bg-accent px-3 py-1.5 text-[13px] font-semibold text-accent-ink hover:bg-accent-hover sm:inline-block"
          >
            {headerCta.label}
          </Link>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded text-ink lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
              {mobileOpen ? (
                <path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile navigation */}
      {mobileOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile"
          className="h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-line bg-canvas px-5 pb-10 pt-4 lg:hidden"
        >
          <ul className="divide-y divide-line">
            {mainNav.map((item) =>
              isGroup(item) ? (
                <li key={item.label}>
                  <details className="group py-1">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-base font-semibold">
                      {item.label}
                      <span className="transition-transform group-open:rotate-180">
                        <Caret open={false} />
                      </span>
                    </summary>
                    <ul className="space-y-1 pb-3 pl-3">
                      {item.columns.flatMap((c) => c.links).map((link) => (
                        <li key={link.href}>
                          <Link
                            href={link.href}
                            onClick={closeAll}
                            {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
                            className="block py-2 text-muted hover:text-ink"
                          >
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ) : (
                <li key={item.label}>
                  <Link href={item.href} onClick={closeAll} className="block py-4 text-base font-semibold">
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
          <Link
            href={headerCta.href}
            onClick={closeAll}
            className="mt-6 inline-block rounded-[3px] bg-accent px-4 py-2.5 font-semibold text-accent-ink"
          >
            {headerCta.label}
          </Link>
        </nav>
      )}
    </header>
  );
}
