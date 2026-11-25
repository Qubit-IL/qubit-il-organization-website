import Image from "next/image";
import type { Org } from "@/content/ecosystem";
import { cx } from "./primitives";

/**
 * A grid of organization logos on an always-dark band (the logos are white artwork).
 * Each logo links to the organization's site when `href` is set.
 */
export function LogoGrid({ orgs, className }: { orgs: Org[]; className?: string }) {
  return (
    <ul className={cx("theme-dark grid grid-cols-2 gap-px overflow-hidden rounded-card bg-white/10 sm:grid-cols-3", className)}>
      {orgs.map((org) => {
        const img = (
          <Image
            src={org.logo}
            alt={org.name}
            width={320}
            height={80}
            className="h-10 w-auto max-w-[78%] object-contain opacity-85 transition-opacity group-hover:opacity-100 sm:h-12"
          />
        );
        return (
          <li key={org.name} className="bg-feature">
            {org.href ? (
              <a
                href={org.href}
                target="_blank"
                rel="noreferrer"
                title={org.name}
                className="group flex h-28 items-center justify-center px-4"
              >
                {img}
              </a>
            ) : (
              <div title={org.name} className="group flex h-28 items-center justify-center px-4">
                {img}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
