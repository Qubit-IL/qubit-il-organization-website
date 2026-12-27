"use client";

import { useState } from "react";
import type { LogoCard, Technology } from "@/payload/queries/companies";
import { LogoList } from "@/components/ui/LogoGrid";
import { cx, type } from "@/components/ui/primitives";

/**
 * The ecosystem companies' logos under a row of buttons, one per technology. One technology at a time;
 * "All" shows every company, including those with no technology tag yet.
 */
export function TechnologyFilter({
  orgs,
  technologies,
}: {
  orgs: LogoCard[];
  /** The technologies to offer, in order. Leave out any that no company has. */
  technologies: readonly { label: string; value: Technology }[];
}) {
  const [active, setActive] = useState<Technology | null>(null);
  const shown = active ? orgs.filter((org) => org.tags.includes(active)) : orgs;

  return (
    <>
      <div role="group" aria-label="Filter companies by technology" className="flex flex-wrap gap-2">
        {[{ label: "All", value: null }, ...technologies].map(({ label, value }) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === value}
            onClick={() => setActive(value)}
            className={cx(
              "cursor-pointer rounded-card border px-4 py-2 text-sm font-semibold transition-colors",
              active === value
                ? "border-accent bg-accent text-accent-ink"
                : "border-line-strong text-ink hover:border-ink hover:bg-ink/5",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <p aria-live="polite" className={cx("mb-6 mt-4", type.meta)}>
        {shown.length === 1 ? "1 company" : `${shown.length} companies`}
      </p>
      <LogoList orgs={shown} />
    </>
  );
}
