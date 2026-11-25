import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Programs",
  description: "Research grants, student fellowships and education programs.",
};

function Facts({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-6 grid gap-4 sm:grid-cols-3">
      {items.map(([k, v]) => (
        <div key={k} className="rounded-card bg-surface p-5">
          <dt className="text-xs uppercase tracking-[0.12em] text-subtle">{k}</dt>
          <dd className="mt-1 font-semibold text-ink">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ProgramsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Programs"
        title="Ways to learn, research and grow with us"
        intro="Whether you are a student, a researcher or simply curious, there is a program for you."
      />

      <SplitSection id="grants" title="Research grants">
        <p className="text-lg leading-relaxed">
          Seed funding for early-career researchers working on quantum computing, sensing or communication.
        </p>
        <Facts items={[["Award", "Up to $50,000"], ["Duration", "12–24 months"], ["Deadline", "March 31, 2027"]]} />
        <Button href="/contact" className="mt-8">
          Ask about eligibility
        </Button>
      </SplitSection>

      <SplitSection id="fellowships" title="Student fellowships">
        <p className="text-lg leading-relaxed">
          A twelve-month program with a stipend, mentorship and conference travel for graduate students.
        </p>
        <Facts items={[["Cohort", "12 fellows"], ["Stipend", "Monthly"], ["Applications", "Open in spring"]]} />
      </SplitSection>

      <SplitSection id="education" title="Education">
        <p className="text-lg leading-relaxed">
          Free introductory courses, teacher workshops and a public lecture series that explains quantum technology
          without the jargon.
        </p>
        <ul className="mt-6 list-disc space-y-2 pl-5">
          <li>Quantum fundamentals — a self-paced online course</li>
          <li>Workshops for high-school teachers</li>
          <li>Quantum Foundations lecture series</li>
        </ul>
        <Button href="/events#series" className="mt-8">
          See upcoming lectures
        </Button>
      </SplitSection>
    </>
  );
}
