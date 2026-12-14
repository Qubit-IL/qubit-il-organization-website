import type { ReactNode } from "react";
import { inter } from "@/design/font";
import { FollowSystemTheme } from "./FollowSystemTheme";

/**
 * An /admin provider: loads the site's Inter for the admin theme (`src/app/(payload)/admin-theme.css`,
 * generated from the tokens, sets Payload's font to `var(--font-inter)`), and keeps the theme in step
 * with the system setting while the page is open.
 *
 * Payload renders <html> itself, so next/font's class can't go on it; the variable is set on :root instead.
 */
export function AdminTheme({ children }: { children?: ReactNode }) {
  return (
    <>
      <style href="admin-font" precedence="default">{`:root{--font-inter:${inter.style.fontFamily}}`}</style>
      <FollowSystemTheme />
      {children}
    </>
  );
}
