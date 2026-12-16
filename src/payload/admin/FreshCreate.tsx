"use client";

import { useEffect, type ReactNode } from "react";

const CREATE = /^\/admin\/collections\/[^/]+\/create$/;

/**
 * Makes every "Create New" a full page load.
 *
 * With autosave on, opening /admin/collections/<x>/create makes the record on the server and redirects to it.
 * Next's in-browser router remembers that redirect and replays it, so pressing Create New a second time
 * reopened the previous new record while the server quietly made another. A full load always asks the server.
 */
export function FreshCreate({ children }: { children?: ReactNode }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank") return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || !CREATE.test(url.pathname)) return;
      e.preventDefault();
      e.stopPropagation();
      location.assign(url.href);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return children;
}
