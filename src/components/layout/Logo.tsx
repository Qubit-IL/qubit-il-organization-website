import { site } from "@/config/site";
import { logo } from "@/design/logo";
import { tokens } from "@/design/tokens";
import { cx } from "@/components/ui/primitives";

/**
 * Qubit-IL logo as inline SVG. The ring is always brand cyan; the lettering uses the current
 * text color, so it follows the theme (and section surfaces) without separate light/dark files.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox={logo.viewBox} role="img" aria-label={site.name} className={cx("h-8 w-auto", className)}>
      <path fill={tokens.palette.cyan["400"]} d={logo.ring} />
      <path fill="currentColor" fillRule="evenodd" d={logo.wordmark + logo.tagline} />
    </svg>
  );
}
