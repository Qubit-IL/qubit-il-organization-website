"use client";

import { useEffect } from "react";
import { useTheme, type Theme } from "@payloadcms/ui";

/**
 * Payload reads the system's light or dark setting once, when a page loads. This switches the open admin
 * too when the setting changes (say, the OS turning dark at sunset), unless the person picked a theme of
 * their own in their account settings.
 */
export function FollowSystemTheme() {
  const { autoMode, setTheme } = useTheme();
  useEffect(() => {
    if (autoMode === false) return;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    // "auto" re-reads the system setting; Payload accepts it at runtime though its type leaves it out.
    const follow = () => setTheme("auto" as Theme);
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, [autoMode, setTheme]);
  return null;
}
