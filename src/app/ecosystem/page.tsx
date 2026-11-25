import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Media, type MediaSpec } from "@/components/ui/Media";
import { LogoGrid } from "@/components/ui/LogoGrid";
import { Button } from "@/components/ui/primitives";
import { academia, companies } from "@/content/ecosystem";

export const metadata: Metadata = {
  title: "Israel's Quantum Ecosystem",
  description: "Discover the companies, institutions, and partners building Israel's quantum future.",
};

const areas: { id: string; title: string; body: string; media: MediaSpec }[] = [
  {
    id: "computing",
    title: "Quantum computing",
    body: "Israeli teams are building across the whole stack: photonic and cold-atom hardware, control systems, error mitigation, and high-level software for designing quantum algorithms.",
    media: { src: "/images/photos/quantum-processor.jpg", alt: "A quantum processor glowing on a circuit board" },
  },
  {
    id: "sensing",
    title: "Quantum sensing",
    body: "From diamonds and atomic defects to precision measurement, quantum sensors are opening new ways to measure the world, including biological measurements that were not possible a decade ago.",
    media: { src: "/images/photos/quantum-chip.jpg", alt: "A quantum chip emitting light above a circuit board" },
  },
  {
    id: "communication",
    title: "Quantum communication & security",
    body: "Post-quantum cryptography, quantum-safe migration, and photonic interconnects: preparing organizations for the Harvest Now, Decrypt Later threat and the networks that come next.",
    media: { src: "/images/photos/quantum-network.jpg", alt: "A glowing network of connected quantum nodes" },
  },
];

export default function EcosystemPage() {
  return (
    <>
      <PageHeader
        eyebrow="Ecosystem"
        title="Israel's quantum ecosystem"
        intro="Discover the companies, institutions, and partners building Israel's quantum future, across sensing, communication and compute."
      />

      {areas.map((a) => (
        <SplitSection key={a.id} id={a.id} title={a.title}>
          <div className="grid gap-6 sm:grid-cols-[1.2fr_1fr] sm:items-center">
            <p className="text-lg leading-relaxed">{a.body}</p>
            <Media media={a.media} className="aspect-[4/3]" sizes="(min-width: 640px) 33vw, 100vw" />
          </div>
        </SplitSection>
      ))}

      <SplitSection id="companies" title="Ecosystem companies">
        <p className="mb-6 leading-relaxed">
          Startups and companies developing quantum hardware, software, security and enabling technologies in Israel.
        </p>
        <LogoGrid orgs={companies} />
      </SplitSection>

      <SplitSection id="academia" title="Academic institutions">
        <p className="mb-6 leading-relaxed">
          Israel&apos;s universities and research institutes, home to world-leading quantum science and engineering labs.
        </p>
        <LogoGrid orgs={academia} />
      </SplitSection>

      <SplitSection id="join" title="Is your company missing?">
        <p className="leading-relaxed">
          Join Israel&apos;s quantum ecosystem directory and connect with the community.
        </p>
        <Button href="/contact" className="mt-6">
          Submit your company
        </Button>
      </SplitSection>
    </>
  );
}
