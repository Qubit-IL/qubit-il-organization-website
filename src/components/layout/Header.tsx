"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { headerCta, mainNav, site, type NavGroup, type NavItem } from "@/config/site";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { Container, cx, type } from "@/components/ui/primitives";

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

  // Desktop dropdowns also open on hover; a short delay keeps them open while the pointer crosses the gap.
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverOpen = (label: string) => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setOpenMenu(label);
  };
  const hoverClose = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpenMenu(null), 150);
  };

  const closeAll = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-header/90 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink"
      >
        Skip to main content
      </a>
      <Container ref={navRef} className="flex h-14 items-center gap-6">
        <Link href="/" onClick={closeAll} className="flex items-center gap-3" aria-label={`${site.name} home`}>
          <Logo />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main" className="hidden h-full lg:block">
          <ul className="flex h-full items-center gap-1">
            {mainNav.map((item) =>
              isGroup(item) ? (
                <li
                  key={item.label}
                  className="relative h-full"
                  onMouseEnter={() => hoverOpen(item.label)}
                  onMouseLeave={hoverClose}
                >
                  <div
                    className={cx(
                      "flex h-full items-center text-sm text-ink/90",
                      openMenu === item.label && "text-ink shadow-[inset_0_-2px_0_var(--color-accent)]",
                    )}
                  >
                    {item.href && (
                      <Link href={item.href} onClick={closeAll} className="flex h-full items-center pl-3 hover:text-ink">
                        {item.label}
                      </Link>
                    )}
                    <button
                      type="button"
                      aria-expanded={openMenu === item.label}
                      aria-controls={`menu-${item.label}`}
                      aria-label={item.href ? `${item.label} menu` : undefined}
                      onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)}
                      className={cx(
                        "flex h-full items-center gap-1.5 pr-3 hover:text-ink",
                        item.href ? "pl-1.5" : "pl-3",
                      )}
                    >
                      {!item.href && item.label}
                      <Caret open={openMenu === item.label} />
                    </button>
                  </div>
                  {openMenu === item.label && (
                    <div
                      id={`menu-${item.label}`}
                      className="absolute left-0 top-full flex min-w-64 gap-10 rounded-b-card border border-t-0 border-line bg-menu p-6 shadow-2xl"
                    >
                      {item.columns.map((col) => (
                        <div key={col.title} className="min-w-44">
                          <p className={cx("mb-3", type.label)}>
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
                  <Link href={item.href} onClick={closeAll} className="px-3 text-sm text-ink/90 hover:text-ink">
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
            className="hidden h-9 items-center rounded-card bg-accent px-4 text-sm font-semibold text-accent-ink hover:bg-accent-hover sm:inline-flex"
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
      </Container>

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
                      {item.href && (
                        <li>
                          <Link href={item.href} onClick={closeAll} className="block py-2 font-semibold text-ink hover:text-accent">
                            {item.label} overview
                          </Link>
                        </li>
                      )}
                      {item.columns.flatMap((c) => c.links).filter((l) => l.href !== item.href).map((link) => (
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
            className="mt-6 inline-block rounded-card bg-accent px-5 py-2.5 font-semibold text-accent-ink"
          >
            {headerCta.label}
          </Link>
        </nav>
      )}
    </header>
  );
}
