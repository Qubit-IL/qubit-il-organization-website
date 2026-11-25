"use client";

/**
 * Inline script that runs during HTML parsing (before first paint) on full page loads.
 * On the client it renders as inert text/plain so React doesn't warn about <script> tags.
 * Pattern from the Next.js "Preventing flash before hydration" guide.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
