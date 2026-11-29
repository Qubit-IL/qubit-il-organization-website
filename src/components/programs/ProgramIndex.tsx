import Link from "next/link";
import type { ProgramLine } from "@/content/programs";
import { cx, type } from "@/components/ui/primitives";

/**
 * The programs drawn as a quantum circuit: one wire per program, starting from its audience as a ket
 * (|founders⟩), passing through "gates" (the program and its key facts) and ending in a measurement
 * gate that jumps to the program's section. Hovering a line lights the wire and sends a pulse along it.
 * Gates sit on `bg-canvas` so they cut the wire, so use this on a canvas-toned section.
 */
export function ProgramIndex({ lines }: { lines: ProgramLine[] }) {
  return (
    <ol className="divide-y divide-line border-y border-line lg:divide-y-0 lg:border-y-0">
      {lines.map((p) => (
        <li key={p.id}>
          <Link
            href={`#${p.id}`}
            className="group grid items-center gap-x-8 gap-y-4 py-6 lg:grid-cols-[9rem_minmax(0,1fr)] lg:py-5"
          >
            <span className="font-mono text-sm text-subtle transition-colors group-hover:text-accent">
              |{p.audience}⟩
            </span>

            <span className="relative flex flex-wrap items-center gap-3 lg:flex-nowrap">
              {/* The wire, and the pulse that travels it on hover (drawn under the gates). */}
              <span
                aria-hidden
                className="absolute inset-x-0 top-1/2 hidden h-px bg-line-strong transition-colors duration-300 group-hover:bg-accent lg:block"
              />
              <span
                aria-hidden
                className="absolute top-1/2 hidden size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-0 shadow-[0_0_12px_var(--color-accent)] group-hover:animate-qubit lg:block"
              />

              <span
                className={cx(
                  "relative shrink-0 rounded-card border border-line-strong bg-canvas px-5 py-3 transition-colors group-hover:border-accent w-full lg:w-[21rem]",
                  type.h3,
                )}
              >
                {p.name}
              </span>
              {p.gates.map((g) => (
                <span key={g} className="relative whitespace-nowrap rounded-card border border-line bg-canvas px-3 py-1.5 text-sm text-muted">
                  {g}
                </span>
              ))}
              {p.status && (
                <span className="relative inline-flex items-center gap-2 whitespace-nowrap rounded-card bg-canvas px-2 py-1.5 text-sm font-semibold text-accent">
                  <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-accent" />
                  {p.status}
                </span>
              )}
              <Meter />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

/** The measurement gate at the end of each wire; its needle swings when the line is hovered. */
function Meter() {
  return (
    <span className="relative ml-auto flex size-12 shrink-0 items-center justify-center rounded-card border border-line-strong bg-canvas text-ink transition-colors group-hover:border-accent group-hover:text-accent">
      <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <path d="M4 16a8 8 0 0 1 16 0" />
        <path
          d="M12 16 8.5 9.5"
          className="origin-[12px_16px] transition-transform duration-500 ease-out group-hover:rotate-[70deg]"
        />
      </svg>
    </span>
  );
}
