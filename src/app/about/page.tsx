import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Media } from "@/components/ui/Media";
import { LogoGrid } from "@/components/ui/LogoGrid";
import { companies, partners } from "@/content/ecosystem";

export const metadata: Metadata = {
  title: "About us",
  description: "Qubit-IL's mission, vision and values for advancing Israel's quantum technology ecosystem.",
};

type Person = { name: string; role: string; photo: string };

const team: Person[] = [
  { name: "Tami Mazel Shachar", role: "CEO", photo: "/images/team/tami-mazel-shachar.jpg" },
  { name: "Ziv Kagan", role: "Program Manager", photo: "/images/team/ziv-kagan.jpg" },
];

const board: Person[] = [
  { name: "Gal Bar Dea", role: "Chairman of the Board", photo: "/images/team/gal-bar-dea.jpg" },
  { name: "Shai Lev", role: "Founder & Board Member", photo: "/images/team/shai-lev.jpg" },
  { name: "Shir Lichtig", role: "Founder & Board Member", photo: "/images/team/shir-lichtig.jpg" },
  { name: "Dorit Dor", role: "Board Member", photo: "/images/team/dorit-dor.jpg" },
  { name: "Ayal Itzkovitz", role: "Board Member", photo: "/images/team/ayal-itzkovitz.jpg" },
  { name: "Iday Keynan", role: "Board Member", photo: "/images/team/iday-keynan.jpg" },
  { name: "Tomer Diari", role: "Board Member", photo: "/images/team/tomer-diari.jpg" },
];

function People({ people }: { people: Person[] }) {
  return (
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {people.map((p) => (
        <li key={p.name} className="overflow-hidden rounded-card bg-surface">
          <Media
            media={{ src: p.photo, alt: `Portrait of ${p.name}`, position: "center 25%" }}
            rounded="none"
            className="aspect-square"
            sizes="(min-width: 1024px) 22vw, 50vw"
          />
          <div className="p-4">
            <p className="font-semibold text-ink">{p.name}</p>
            <p className="text-sm">{p.role}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About us"
        title="Building Israel's quantum future through community, education, and innovation"
        intro="Qubit-IL is Israel's leading quantum technology community, bringing together researchers, entrepreneurs, students, and industry leaders to accelerate the development and adoption of quantum technologies."
      />

      <SplitSection id="mission" title="Our mission">
        <div className="space-y-4 text-lg leading-relaxed">
          <p>
            Founded to bridge the gap between academia and industry, we provide a platform for knowledge sharing,
            networking, and collaboration. Our mission is to establish Israel as a global leader in the quantum era by
            fostering innovation, supporting startups, and developing the next generation of quantum talent.
          </p>
          <p>
            Through events, educational programs, and community initiatives, we&apos;re building an ecosystem where quantum
            ideas become reality. Join us in shaping the quantum future.
          </p>
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-3">
          {[
            [
              "Mission-driven",
              "Accelerating Israel's quantum technology ecosystem through education, collaboration, and community building.",
            ],
            [
              "Community-focused",
              "Bringing together researchers, entrepreneurs, students, and industry leaders to foster innovation and knowledge sharing.",
            ],
            [
              "Future-oriented",
              "Building the foundation for Israel's leadership in the quantum era, preparing the next generation of quantum innovators.",
            ],
          ].map(([t, d]) => (
            <li key={t} className="rounded-card bg-surface p-5">
              <p className="font-semibold text-ink">{t}</p>
              <p className="mt-1 text-sm">{d}</p>
            </li>
          ))}
        </ul>
      </SplitSection>

      <SplitSection id="team" title="Team & board">
        <p className="mb-6">The dedicated minds working together to shape and grow our community.</p>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-subtle">Our team</h3>
        <People people={team} />
        <h3 className="mb-4 mt-10 text-sm font-semibold uppercase tracking-[0.12em] text-subtle">Board members</h3>
        <People people={board} />
      </SplitSection>

      <SplitSection id="partners" title="Partners & members">
        <p className="mb-6">
          Our members and partners share the conviction that quantum technology is a national opportunity. They invest
          in the ecosystem: supporting programs, opening doors, and helping connect research, industry, and government.
        </p>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-[0.12em] text-subtle">Partners</h3>
        <LogoGrid orgs={partners} />
        <h3 className="mb-4 mt-10 text-sm font-semibold uppercase tracking-[0.12em] text-subtle">Members</h3>
        <LogoGrid orgs={companies.filter((c) => c.member)} />
      </SplitSection>
    </>
  );
}
