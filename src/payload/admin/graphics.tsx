import { site } from "@/config/site";
import { logo } from "@/design/logo";
import { tokens } from "@/design/tokens";

/*
 * /admin's logo and icon (Payload's `admin.components.graphics`), drawn from the site's own logo geometry.
 * The ring is always brand cyan; the lettering takes the text colour, so it follows the admin's theme.
 */

/** The full logo, on the login, invite and other logged-out screens. */
export function AdminLogo() {
  return (
    <svg viewBox={logo.viewBox} role="img" aria-label={site.name} style={{ width: "13rem", height: "auto", color: "var(--theme-text)" }}>
      <path fill={tokens.palette.cyan["400"]} d={logo.ring} />
      <path fill="currentColor" fillRule="evenodd" d={logo.wordmark + logo.tagline} />
    </svg>
  );
}

/** The ring alone, in the nav and the breadcrumb's home link. */
export function AdminIcon() {
  return (
    <svg viewBox="0 0 334 334" role="img" aria-label={site.name} style={{ width: "100%", height: "100%" }}>
      <path fill={tokens.palette.cyan["400"]} d={logo.ring} />
    </svg>
  );
}
