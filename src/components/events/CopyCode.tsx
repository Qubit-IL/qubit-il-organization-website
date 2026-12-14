"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "@/components/ui/primitives";

/** A code shown in a monospaced box, with a button that copies it for pasting into another site's form. */
export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return; // No clipboard access: the code stays on screen and is selectable.
    }
    setCopied(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  };

  return (
    <span className="inline-flex items-center gap-1 rounded-card border border-line-strong bg-canvas py-1 pl-3 pr-1">
      {/* Monospaced, so 1, l and I can be told apart. */}
      <code className="select-all font-mono font-semibold tracking-wide text-ink">{code}</code>
      <button
        type="button"
        onClick={copy}
        className={cx("min-w-16 rounded px-2.5 py-1.5 text-sm font-semibold text-accent hover:bg-surface")}
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? "Code copied" : ""}
      </span>
    </span>
  );
}
