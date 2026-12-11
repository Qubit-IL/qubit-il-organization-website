/** Screens under /admin that someone who still has to set up an authenticator app may open. */
const openWhileOwingSetup = ["/setup-totp", "/verify-totp", "/login", "/logout", "/logout-inactivity", "/forgot", "/reset"];

/**
 * Where to send an Admin or Editor without an authenticator app who opens this /admin path: the setup
 * screen, coming back here afterwards. `null` for the screens they still need (logging out, resetting a
 * password, the setup screen itself).
 */
export function setupRedirectFor(pathname: string, adminRoute: string): string | null {
  const rest = pathname.slice(adminRoute.length).replace(/\/$/, "") || "/";
  if (openWhileOwingSetup.some((p) => rest === p || rest.startsWith(`${p}/`))) return null;
  return `${adminRoute}/setup-totp?back=${encodeURIComponent(pathname)}`;
}
