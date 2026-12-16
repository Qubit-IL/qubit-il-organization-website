"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast, useConfig } from "@payloadcms/ui";

const CREATE = /^\/admin\/collections\/([^/]+)\/create$/;

/**
 * "Create New" on a collection with autosave (Events): makes the draft through the API, then opens it.
 *
 * Payload's own way makes the record while /create renders on the server, then redirects to it. Under Next's
 * in-app navigation with Cache Components that ran out of step: the browser opened the previous new record
 * while the server made another, and dev renders made extra empty ones. Making it first, exactly once, as
 * the person, then opening an existing record, avoids all of it. Collections without autosave are untouched:
 * their /create is an empty form that saves nothing until Save.
 */
export function FreshCreate({ children }: { children?: ReactNode }) {
  const router = useRouter();
  const { config } = useConfig();
  const busy = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank") return;
      const url = new URL(link.href, location.href);
      const slug = url.origin === location.origin ? CREATE.exec(url.pathname)?.[1] : undefined;
      const drafts = config.collections.find((c) => c.slug === slug)?.versions?.drafts;
      if (!slug || !drafts || !drafts.autosave) return;

      e.preventDefault();
      e.stopPropagation();
      if (busy.current) return;
      busy.current = true;
      fetch(`${config.serverURL}${config.routes.api}/${slug}?draft=true&depth=0`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      })
        .then(async (res) => {
          const body = (await res.json().catch(() => ({}))) as { doc?: { id: number | string }; errors?: { message: string }[] };
          if (!res.ok || !body.doc) throw new Error(body.errors?.[0]?.message ?? "Couldn't create it.");
          router.push(`${config.routes.admin}/collections/${slug}/${body.doc.id}`);
        })
        .catch((err: Error) => toast.error(err.message))
        .finally(() => {
          busy.current = false;
        });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [config, router]);

  return children;
}
