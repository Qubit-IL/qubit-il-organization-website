import { Container, Eyebrow } from "./primitives";

/** Top banner for inner pages: eyebrow, H1 and intro over a soft quantum-teal glow. */
export function PageHeader({ eyebrow, title, intro }: { eyebrow?: string; title: string; intro?: string }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_0%,var(--color-glow-a),transparent_55%),radial-gradient(ellipse_at_90%_100%,var(--color-glow-b),transparent_50%)]"
      />
      <Container className="py-20 sm:py-28">
        {eyebrow && <Eyebrow className="mb-4">{eyebrow}</Eyebrow>}
        <h1 className="max-w-4xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted">{intro}</p>}
      </Container>
    </section>
  );
}

/** Two-column block: heading on the left, content on the right. Used for anchored sub-sections. */
export function SplitSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-line py-16 sm:py-20">
      <Container className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2>
        <div className="text-muted">{children}</div>
      </Container>
    </section>
  );
}
