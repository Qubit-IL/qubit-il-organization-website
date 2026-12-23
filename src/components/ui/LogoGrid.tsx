import Image from "next/image";
import type { LogoCard as Org } from "@/payload/queries/companies";
import { cx, externalProps, type } from "./primitives";

type Group = { title?: string; orgs: Org[] };

/**
 * A borderless wall of organization logos that sits on whatever surface it's placed on.
 * The artwork is white-on-transparent; `.logo-mono` renders it dark in light mode, so the same
 * files work in both themes. Each logo links to the organization's site when `href` is set.
 * Pass `orgs` for one list, or `groups` for several labeled lists.
 */
export function LogoGrid({
  orgs,
  groups,
  size,
  className,
}: {
  orgs?: Org[];
  groups?: Group[];
  size?: LogoSize;
  className?: string;
}) {
  const lists = groups ?? [{ orgs: orgs ?? [] }];
  return (
    <div className={cx("space-y-10", className)}>
      {lists.map((g, i) => (
        <div key={g.title ?? i}>
          {g.title && <h3 className={cx("mb-4", type.label)}>{g.title}</h3>}
          <LogoList orgs={g.orgs} size={size} />
        </div>
      ))}
    </div>
  );
}

/** "md" for wordmarks (6 across); "mark" for a mix of wordmarks and round marks (5 across); "lg" for detailed crests such as university logos (4 across, taller). */
type LogoSize = "md" | "mark" | "lg";
const sizes: Record<LogoSize, { grid: string; box: string; img: string }> = {
  md: { grid: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6", box: "h-24", img: "h-9" },
  mark: { grid: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5", box: "h-24", img: "h-12" },
  lg: { grid: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4", box: "h-32", img: "h-16" },
};

/** The bare logo grid, for callers that add their own heading or filtering. */
export function LogoList({ orgs, size = "md" }: { orgs: Org[]; size?: LogoSize }) {
  return (
    <ul className={cx("grid gap-2", sizes[size].grid)}>
      {orgs.map((org) => (
        <li key={org.name}>
          <Logo org={org} size={size} />
        </li>
      ))}
    </ul>
  );
}

function Logo({ org, size }: { org: Org; size: LogoSize }) {
  const box = cx("group flex items-center justify-center rounded-card px-6", sizes[size].box);
  const img = (
    <Image
      src={org.logo}
      alt={org.name}
      width={320}
      height={80}
      className={cx("logo-mono w-auto", sizes[size].img, "max-w-full object-contain opacity-75 transition-opacity group-hover:opacity-100")}
    />
  );
  return org.href ? (
    <a href={org.href} {...externalProps(org.href)} title={org.name} className={cx(box, "transition-colors hover:bg-ink/5")}>
      {img}
    </a>
  ) : (
    <div title={org.name} className={box}>
      {img}
    </div>
  );
}
