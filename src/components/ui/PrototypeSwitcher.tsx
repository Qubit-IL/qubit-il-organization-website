"use client";

/**
 * PROTOTYPE tool — floating bar that cycles one search param (default `?variant=`).
 * ← / → keys cycle the primary bar; Shift+← / Shift+→ cycle a bar with `shiftKeys`.
 * Never renders in production builds.
 */

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function PrototypeSwitcher({
  variants,
  current,
  param = "variant",
  shiftKeys = false,
  bottom = 20,
}: {
  variants: { key: string; name: string }[];
  current: string;
  param?: string;
  shiftKeys?: boolean;
  bottom?: number;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const index = Math.max(0, variants.findIndex((v) => v.key === current));

  const go = (delta: number) => {
    const next = variants[(index + delta + variants.length) % variants.length];
    const p = new URLSearchParams(params.toString());
    p.set(param, next.key);
    router.replace(`${pathname}?${p}`, { scroll: false });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]") || e.shiftKey !== shiftKeys) return;
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (process.env.NODE_ENV === "production") return null;
  const v = variants[index];
  return (
    <div
      style={{ zIndex: 2147483647, bottom }}
      className="fixed left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#fde047] p-1 font-mono text-xs text-[#000] shadow-[0_8px_30px_rgb(0_0_0/0.35)]"
    >
      <button type="button" onClick={() => go(-1)} className="rounded-full px-3 py-1.5 hover:bg-[#0001]" aria-label={`Previous ${param}`}>
        ←
      </button>
      <span className="min-w-56 text-center">
        <b>{shiftKeys ? "⇧ " : ""}{param} {index + 1}/{variants.length}</b> · {v.name}
      </span>
      <button type="button" onClick={() => go(1)} className="rounded-full px-3 py-1.5 hover:bg-[#0001]" aria-label={`Next ${param}`}>
        →
      </button>
    </div>
  );
}
