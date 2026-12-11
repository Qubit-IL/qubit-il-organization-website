"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@payloadcms/ui";
import { owedCode, type Person } from "../access/can";
import { setupRedirectFor } from "./mfa-gate";

/** The same redirect as MfaSetupGate, for moves inside /admin that don't reload the page. */
export function MfaSetupGateClient({ children, adminRoute }: { children: ReactNode; adminRoute: string }) {
  const { user } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    const target = user && owedCode(user as unknown as Person) === "setup" ? setupRedirectFor(pathname, adminRoute) : null;
    if (target) router.push(target);
  }, [user, pathname, router, adminRoute]);
  return children;
}
