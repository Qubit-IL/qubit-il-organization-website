import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Payload } from "payload";
import { owedCode, type Person } from "../access/can";
import { setupRedirectFor } from "./mfa-gate";
import { MfaSetupGateClient } from "./MfaSetupGateClient";

/**
 * An /admin provider: an Admin or Editor who hasn't set up an authenticator app yet is sent to
 * payload-totp's setup screen, whatever page they open. (payload-totp itself sends people who set one up
 * to its code screen.) The server refuses them everything else anyway; this only shows them the way.
 *
 * The page's path comes from the `x-pathname` header that `src/proxy.ts` adds for /admin.
 */
export async function MfaSetupGate({ children, payload, user }: { children: ReactNode; payload: Payload; user?: Person | null }) {
  const adminRoute = payload.config.routes.admin;
  const pathname = (await headers()).get("x-pathname") ?? adminRoute;
  const target = user && owedCode(user) === "setup" ? setupRedirectFor(pathname, adminRoute) : null;
  if (target) redirect(target);
  return <MfaSetupGateClient adminRoute={adminRoute}>{children}</MfaSetupGateClient>;
}
