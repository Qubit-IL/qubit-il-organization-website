import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Media } from "@/components/ui/Media";

export const metadata: Metadata = {
  title: "About us",
  description: "Our mission, team and partners.",
};

// Placeholder people — replace with your team.
const team = [
  { name: "Dr. Alex Morgan", role: "Executive Director" },
  { name: "Prof. Sam Rivera", role: "Chair of the Board" },
  { name: "Dr. Noa Levi", role: "Head of Research Programs" },
  { name: "Jordan Lee", role: "Education Lead" },
  { name: "Dr. Priya Shah", role: "Board Member" },
  { name: "Chris Okafor", role: "Community & Partnerships" },
];

const partners = ["University A", "University B", "Research Institute C", "Industry Partner D", "Foundation E", "National Lab F"];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="A non-profit for open, collaborative quantum research"
        intro="We connect researchers, students, educators and industry to accelerate quantum science for the public good."
      />

      <SplitSection id="mission" title="Our mission">
        <p className="text-lg leading-relaxed">
          Quantum technologies will reshape computing, sensing and communication. We exist to make sure that progress is
          open, inclusive and grounded in excellent science — by funding research, educating the next generation and
          building bridges between institutions.
        </p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            ["Fund", "Grants and fellowships for promising researchers."],
            ["Educate", "Free learning resources, lectures and workshops."],
            ["Connect", "Events and partnerships across academia and industry."],
          ].map(([t, d]) => (
            <li key={t} className="rounded-card bg-surface p-5">
              <p className="font-semibold text-ink">{t}</p>
              <p className="mt-1 text-sm">{d}</p>
            </li>
          ))}
        </ul>
      </SplitSection>

      <SplitSection id="team" title="Team & board">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((p, i) => (
            <li key={p.name} className="overflow-hidden rounded-card bg-surface">
              <Media
                media={{ alt: `Portrait of ${p.name}`, motif: "sphere", tone: (["teal", "blue", "violet"] as const)[i % 3] }}
                rounded="none"
                className="aspect-[4/3]"
                sizes="(min-width: 1024px) 25vw, 50vw"
              />
              <div className="p-4">
                <p className="font-semibold text-ink">{p.name}</p>
                <p className="text-sm">{p.role}</p>
              </div>
            </li>
          ))}
        </ul>
      </SplitSection>

      <SplitSection id="partners" title="Partners">
        <p className="mb-6">We are grateful to the institutions that support our work.</p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {partners.map((name) => (
            <li
              key={name}
              className="flex h-20 items-center justify-center rounded-card border border-line px-4 text-center text-sm font-semibold text-ink/80"
            >
              {name}
            </li>
          ))}
        </ul>
      </SplitSection>
    </>
  );
}
