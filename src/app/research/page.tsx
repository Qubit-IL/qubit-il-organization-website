import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Media, type MediaSpec } from "@/components/ui/Media";
import { Button } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Research",
  description: "Our focus areas, publications and open datasets.",
};

const areas: { id: string; title: string; body: string; media: MediaSpec }[] = [
  {
    id: "computing",
    title: "Quantum computing",
    body: "Algorithms, error correction and hardware for scalable, fault-tolerant quantum computers.",
    media: { alt: "Qubit lattice", motif: "lattice", tone: "blue" },
  },
  {
    id: "sensing",
    title: "Quantum sensing",
    body: "Ultra-precise measurement of time, fields and motion, with applications from medicine to geology.",
    media: { alt: "Wave interference pattern", motif: "waves", tone: "teal" },
  },
  {
    id: "communication",
    title: "Quantum communication",
    body: "Secure networks built on entanglement and quantum key distribution.",
    media: { alt: "Entangled orbitals", motif: "orbit", tone: "violet" },
  },
];

// Placeholder publications — replace with your own.
const publications = [
  { title: "Low-overhead decoding for surface codes", venue: "Preprint, 2026", href: "https://arxiv.org" },
  { title: "A survey of quantum sensing for biomedical imaging", venue: "Review article, 2026", href: "https://arxiv.org" },
  { title: "Teaching quantum computing in high school: lessons learned", venue: "Education paper, 2025", href: "https://arxiv.org" },
];

export default function ResearchPage() {
  return (
    <>
      <PageHeader
        eyebrow="Research"
        title="Supporting research across the quantum stack"
        intro="We fund and promote work in three focus areas, and we share results openly whenever possible."
      />

      {areas.map((a) => (
        <SplitSection key={a.id} id={a.id} title={a.title}>
          <div className="grid gap-6 sm:grid-cols-[1.2fr_1fr] sm:items-center">
            <p className="text-lg leading-relaxed">{a.body}</p>
            <Media media={a.media} className="aspect-[4/3]" sizes="(min-width: 640px) 33vw, 100vw" />
          </div>
        </SplitSection>
      ))}

      <SplitSection id="publications" title="Publications">
        <ul className="divide-y divide-line border-y border-line">
          {publications.map((p) => (
            <li key={p.title}>
              <a
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="flex flex-col gap-1 py-4 hover:text-ink sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-semibold text-ink">{p.title}</span>
                <span className="text-sm">{p.venue}</span>
              </a>
            </li>
          ))}
        </ul>
      </SplitSection>

      <SplitSection id="data" title="Open datasets">
        <p className="leading-relaxed">
          Datasets and code produced with our support are published under open licenses so anyone can build on them.
        </p>
        <Button href="https://github.com" className="mt-6">
          Browse on GitHub
        </Button>
      </SplitSection>
    </>
  );
}
