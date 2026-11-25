import Image from "next/image";
import { cx } from "./primitives";

export type Motif = "sphere" | "lattice" | "waves" | "orbit" | "chip" | "grid";
export type Tone = "teal" | "blue" | "violet" | "amber" | "slate";

export type MediaSpec = {
  /** Path in /public (e.g. "/images/lab.jpg"). When omitted a generated placeholder is shown. */
  src?: string;
  alt: string;
  motif?: Motif;
  tone?: Tone;
  /** "contain" shows the whole image (use for banners with text); default "cover" fills and crops. */
  fit?: "cover" | "contain";
  /** CSS object-position for cropped images, e.g. "top" for portraits. */
  position?: string;
};

const tones: Record<Tone, [string, string, string]> = {
  teal: ["#0d3b3a", "#2c6e69", "#8fe3d2"],
  blue: ["#0b1d3f", "#1d4f9a", "#8dc8e8"],
  violet: ["#1d1640", "#4b3a9a", "#c3b5ff"],
  amber: ["#2b1a07", "#8a5a1c", "#ffd58a"],
  slate: ["#16181d", "#3a4150", "#cfd6e4"],
};

/**
 * An image slot. With `src` it renders an optimized image; without, it draws an
 * abstract quantum-themed illustration so the layout reads correctly before real assets exist.
 */
export function Media({
  media,
  className,
  rounded = "signature",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
}: {
  media: MediaSpec;
  className?: string;
  rounded?: "signature" | "card" | "none";
  sizes?: string;
  priority?: boolean;
}) {
  const radius =
    rounded === "signature"
      ? "rounded-card rounded-br-media"
      : rounded === "card"
        ? "rounded-card"
        : "";

  return (
    <div className={cx("relative overflow-hidden bg-surface", radius, className)}>
      {media.src ? (
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={media.fit === "contain" ? "object-contain" : "object-cover"}
          style={media.position ? { objectPosition: media.position } : undefined}
        />
      ) : (
        <Placeholder motif={media.motif ?? "sphere"} tone={media.tone ?? "blue"} label={media.alt} />
      )}
    </div>
  );
}

function Placeholder({ motif, tone, label }: { motif: Motif; tone: Tone; label: string }) {
  const [dark, mid, light] = tones[tone];
  const id = `${motif}-${tone}`;
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 400 260"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={dark} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <radialGradient id={`glow-${id}`} cx="0.5" cy="0.45" r="0.6">
          <stop offset="0" stopColor={light} stopOpacity="0.55" />
          <stop offset="1" stopColor={light} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#bg-${id})`} />
      <rect width="400" height="260" fill={`url(#glow-${id})`} />
      <g stroke={light} fill="none" strokeOpacity="0.7">
        {motif === "sphere" && (
          <>
            <circle cx="200" cy="130" r="80" strokeWidth="1.5" />
            <ellipse cx="200" cy="130" rx="80" ry="24" strokeDasharray="4 5" />
            <ellipse cx="200" cy="130" rx="24" ry="80" strokeOpacity="0.4" />
            <line x1="200" y1="130" x2="250" y2="70" strokeWidth="2" />
            <circle cx="250" cy="70" r="5" fill={light} />
          </>
        )}
        {motif === "lattice" &&
          Array.from({ length: 7 }).flatMap((_, r) =>
            Array.from({ length: 11 }).map((_, c) => (
              <circle
                key={`${r}-${c}`}
                cx={60 + c * 28}
                cy={46 + r * 28}
                r={(r + c) % 4 === 0 ? 7 : 5}
                fill={light}
                fillOpacity={(r * c) % 3 === 0 ? 0.85 : 0.3}
                stroke="none"
              />
            )),
          )}
        {motif === "waves" &&
          Array.from({ length: 9 }).map((_, i) => (
            <path
              key={i}
              d={`M0 ${70 + i * 15} C 100 ${20 + i * 15}, 300 ${150 + i * 15}, 400 ${80 + i * 15}`}
              strokeOpacity={0.15 + i * 0.08}
            />
          ))}
        {motif === "orbit" && (
          <>
            <circle cx="200" cy="130" r="14" fill={light} />
            <ellipse cx="200" cy="130" rx="120" ry="40" transform="rotate(25 200 130)" />
            <ellipse cx="200" cy="130" rx="120" ry="40" transform="rotate(-25 200 130)" />
            <ellipse cx="200" cy="130" rx="120" ry="40" transform="rotate(90 200 130)" />
          </>
        )}
        {motif === "chip" && (
          <>
            <rect x="130" y="70" width="140" height="120" rx="10" strokeWidth="1.5" />
            <rect x="165" y="100" width="70" height="60" rx="4" fill={light} fillOpacity="0.15" />
            {Array.from({ length: 6 }).map((_, i) => (
              <g key={i}>
                <line x1={145 + i * 22} y1="70" x2={145 + i * 22} y2="40" />
                <line x1={145 + i * 22} y1="190" x2={145 + i * 22} y2="220" />
              </g>
            ))}
          </>
        )}
        {motif === "grid" && (
          <>
            {Array.from({ length: 11 }).map((_, i) => (
              <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="260" strokeOpacity="0.2" />
            ))}
            {Array.from({ length: 7 }).map((_, i) => (
              <line key={`h${i}`} x1="0" y1={i * 40} x2="400" y2={i * 40} strokeOpacity="0.2" />
            ))}
            <path d="M40 200 L120 160 L200 180 L280 90 L360 60" strokeWidth="2" />
            {[
              [40, 200],
              [120, 160],
              [200, 180],
              [280, 90],
              [360, 60],
            ].map(([x, y]) => (
              <circle key={`${x}`} cx={x} cy={y} r="4" fill={light} />
            ))}
          </>
        )}
      </g>
    </svg>
  );
}
