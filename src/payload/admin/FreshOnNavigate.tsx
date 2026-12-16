"use client";

import { Fragment, type ReactNode } from "react";
import { useRouter } from "next/navigation";

/**
 * Starts each /admin screen fresh when you go to it with a link or a redirect; Back and Forward still restore
 * it as you left it.
 *
 * With Cache Components, Next keeps recent screens alive and restores them with their state. Payload's list
 * and edit screens copy their data into state when they first appear, so a restored screen showed old data:
 * the Events list without the Event just made, and Create New reopening the previous new Event.
 */
export function FreshOnNavigate({ children }: { children: ReactNode }) {
  const { bfcacheId } = useRouter();
  return <Fragment key={bfcacheId}>{children}</Fragment>;
}
