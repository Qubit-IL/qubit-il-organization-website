import { site } from "@/config/site";

/**
 * Placeholder logo: a small qubit mark + wordmark.
 * Replace with your logo, e.g. <Image src="/logo.svg" alt={site.name} width={140} height={28} />.
 */
export function Logo() {
  return (
    <span className="flex items-center gap-3">
      <svg viewBox="0 0 24 24" className="h-6 w-6 text-accent" aria-hidden>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <ellipse cx="12" cy="12" rx="9" ry="3.2" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
        <circle cx="16.5" cy="6.5" r="2" fill="currentColor" />
      </svg>
      <span className="h-5 w-px bg-ink/40" aria-hidden />
      <span className="text-[15px] font-semibold tracking-tight">{site.name}</span>
    </span>
  );
}
