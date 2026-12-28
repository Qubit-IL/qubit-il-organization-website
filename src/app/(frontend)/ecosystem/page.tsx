import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import type { MediaSpec } from "@/components/ui/Media";
import { LogoGrid } from "@/components/ui/LogoGrid";
import { TechnologyFilter } from "@/components/ecosystem/TechnologyFilter";
import { Button, Section, cx, type } from "@/components/ui/primitives";
import { Card } from "@/components/ui/blocks";
import { companyTags } from "@/payload/collections/Companies";
import { getDirectory } from "@/payload/queries/cached";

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

export default async function EcosystemPage() {
  const { members, partners, businesses, academia, leapCohorts, emergingStartups } = await getDirectory();
  const startupGroups = [
    ...leapCohorts.map(({ cohort, orgs }) => ({ title: `LEAP graduates · Cohort ${cohort}`, orgs })),
    ...(emergingStartups.length ? [{ title: "Emerging startups", orgs: emergingStartups }] : []),
  ];
  return (
    <>
      <PageHeader
        art="chip"
        eyebrow="Ecosystem"
        title="Israel's quantum ecosystem"
        intro="Discover the companies, institutions, and partners building Israel's quantum future, across sensing, communication and compute."
      />

      <Section
        id="areas"
        title="Where Israel is building"
        intro="Three fields where Israeli research and startups are pushing quantum technology from the lab to the market."
      >
        <div className="grid gap-6 md:grid-cols-3">
          {areas.map((a) => (
            <Card key={a.id} as="article" id={a.id} media={a.media}>
              <h3 className={type.h3}>{a.title}</h3>
              <p className={cx("mt-2", type.small)}>{a.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section
        id="members"
        tone="dark"
        title="Official Qubit-IL Members & Partners"
        intro="Companies and organizations investing in Israel's quantum ecosystem: co-building programs, opening doors, and supporting the community."
      >
        <LogoGrid
          groups={[
            { title: "Members", orgs: members },
            { title: "Partners", orgs: partners },
          ]}
        />

        {startupGroups.length > 0 && (
          <Card id="startups" role="panel" tone="canvas" className="mt-16 border-l-4 border-accent">
            <h3 className={type.h3}>LEAP Graduates & Emerging Startups</h3>
            <p className={cx("mt-2 max-w-3xl", type.body)}>
              Meet the graduates of LEAP, the quantum startup launchpad of Qubit-IL and Harel GUTS, and early-stage startups
              taking their first steps with Qubit-IL.
            </p>
            <p className={cx("mt-2", type.small)}>
              This introductory tier offers a starting point toward full Qubit-IL membership and its benefits.
            </p>
            <LogoGrid className="mt-8" size="mark" groups={startupGroups} />
          </Card>
        )}
      </Section>

      <Section
        id="companies"
        title="Ecosystem companies"
        intro="Startups and companies developing quantum hardware, software, security and enabling technologies in Israel."
      >
        <TechnologyFilter orgs={businesses} technologies={companyTags.filter(({ value }) => businesses.some((org) => org.tags.includes(value)))} />
      </Section>

      <Section
        id="academia"
        tone="surface"
        title="Academic institutions"
        intro="Israel's universities and research institutes, home to world-leading quantum science and engineering labs."
      >
        <LogoGrid orgs={academia} size="lg" />
      </Section>

      <Section
        id="join"
        align="center"
        title="Is your company missing?"
        intro="Join Israel's quantum ecosystem directory and connect with the community."
        action={<Button href="/contact">Submit your company</Button>}
      />
    </>
  );
}
