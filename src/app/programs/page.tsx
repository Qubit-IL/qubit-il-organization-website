import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/primitives";
import { Media } from "@/components/ui/Media";

export const metadata: Metadata = {
  title: "Programs",
  description: "Leap startup launchpad, Quantum Fellows executive forum, workshops for companies and free school lectures.",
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

function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="mt-4 list-disc space-y-2 pl-5">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}

const leapCohort: [name: string, founders: string, domain: string][] = [
  ["Qubicalz", "Yoav Kimchy", "Quantum computing · hardware and software"],
  ["Queen", "Yaniv Harel", "Quantum security"],
  ["QSphera", "Shiraz Adin", "Quantum software · optimization"],
  ["PhotoniQx", "Ilan Reingold · Prof. Ron Folman", "Photonic interconnects for AI and quantum"],
  ["TrafixCT", "Aviel Sela", "Quantum software · optimization"],
];

export default function ProgramsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Programs"
        title="Ways to build, lead and learn with us"
        intro="From early-stage founders to C-level executives and high-school students: programs that help people take part in leading Israel into the quantum era."
      />

      <SplitSection id="launchpad" title="Leap: Startups Launchpad">
        <p className="text-lg leading-relaxed">
          The quantum startup launchpad of Qubit-IL and Harel GUTS, supporting early-stage quantum ventures with
          mentorship, exposure, and strategic connections. Leap is free and takes no equity.
        </p>
        <Facts items={[["Applications", "Cycle 2 open until 30.11.2026"], ["Format", "8 working sessions, ~4 months"], ["Cost", "Free, no equity"]]} />

        <h3 className="mt-10 font-semibold text-ink">Who we&apos;re looking for</h3>
        <Checklist
          items={[
            "Develop quantum technologies from all domains (sensing, communication and compute), hardware and software",
            "Translate research into industrial applications",
            "Seek exposure, ecosystem support, and strategic connections",
            "Want to take part in leading Israel into the quantum era",
          ]}
        />
        <h3 className="mt-8 font-semibold text-ink">What selected startups receive</h3>
        <Checklist
          items={[
            "Consultancy on legal, IP and business aspects",
            "Exposure within the Israeli quantum ecosystem",
            "Connections to mentors from academia and industry",
            "Visibility across Qubit-IL platforms",
            "Introductions to investors and strategic partners",
            "A stage at flagship community events",
          ]}
        />
        <p className="mt-6 text-sm">The program is intended for Israeli companies and entrepreneurs only.</p>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            ["cohort-session", "Founders and mentors around the table during a Leap storytelling session"],
            ["whiteboard-session", "A founder working through the value case on a whiteboard in front of the cohort"],
            ["icp-session", "A Leap session with the slide Build your ICP on screen"],
            ["category-session", "A Leap session slide reading We are defining the category"],
          ].map(([file, alt]) => (
            <Media
              key={file}
              media={{ src: `/images/launchpad/${file}.jpg`, alt }}
              rounded="card"
              className="aspect-[3/4]"
              sizes="(min-width: 640px) 16vw, 50vw"
            />
          ))}
        </div>
        <h3 className="mb-4 mt-10 font-semibold text-ink">The first cohort</h3>
        <ul className="grid gap-3 sm:grid-cols-2">
          {leapCohort.map(([name, founders, domain]) => (
            <li key={name} className="rounded-card bg-surface p-5">
              <p className="font-semibold text-ink">{name}</p>
              <p className="mt-1 text-sm">{domain}</p>
              <p className="mt-1 text-xs text-subtle">{founders}</p>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/contact">Apply now</Button>
          <Button href="/news/leap-first-cycle" variant="ghost">
            See the first cycle
          </Button>
        </div>
      </SplitSection>

      <SplitSection id="fellows" title="Quantum Fellows">
        <div className="grid gap-8 sm:grid-cols-[1.4fr_1fr] sm:items-start">
          <div className="space-y-4 text-lg leading-relaxed">
            <p>
              Quantum Fellows is Qubit-IL&apos;s executive program for Israel&apos;s most influential industry leaders. Its
              mission is to build awareness at the very top of the market, among the CEOs and C-level executives who set
              strategy, of both the threats and the opportunities of the quantum revolution, before the window to act
              closes.
            </p>
            <p className="text-base">
              Membership is limited exclusively to CEOs and C-level executives, so every conversation is a peer
              conversation, not a lecture. Sectors represented include banking, energy, telecom, defense, logistics and
              government.
            </p>
          </div>
          <video
            className="w-full rounded-card bg-surface"
            src="/video/quantum-fellows.mp4"
            poster="/images/photos/quantum-fellows.jpg"
            controls
            playsInline
            preload="none"
            aria-label="Israel Quantum Fellows program video"
          />
        </div>
        <h3 className="mt-10 font-semibold text-ink">Ten high-level meetings a year</h3>
        <ul className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            ["Lab visits", "On-site visits to leading quantum labs and companies: seeing the technology in action, not just hearing about it."],
            ["Investor meetings", "Sessions with the investors backing the quantum field, unpacking where value is being created and how to think about ROI."],
            ["Regulator & government briefings", "Direct engagement with the regulators and government bodies setting national quantum policy."],
          ].map(([t, d]) => (
            <li key={t} className="rounded-card bg-surface p-5">
              <p className="font-semibold text-ink">{t}</p>
              <p className="mt-1 text-sm">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm">Program manager: Ziv Kagan. Membership is by application.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/contact">Apply now</Button>
          <Button href="/news/quantum-fellows-zurich" variant="ghost">
            Fellows #4 in Zurich
          </Button>
        </div>
      </SplitSection>

      <SplitSection id="education" title="Workshops & school lectures">
        <h3 className="font-semibold text-ink">Executive workshop for companies</h3>
        <p className="mt-2 leading-relaxed">
          Deloitte and Qubit-IL have partnered on a professional workshop that helps organizations enter the quantum
          field with confidence and plan their first steps toward quantum readiness. Four stages, one learning journey:
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5">
          <li>Introduction to the quantum world: core concepts, principles, and the technological promise.</li>
          <li>The business potential of quantum: investments, relevant industries, and implications across domains.</li>
          <li>Quantum in your industry: use cases and opportunities tailored to your sector.</li>
          <li>Hands-on: your company and quantum, shaping a personalized operational plan.</li>
        </ol>
        <Facts items={[["Where", "Deloitte, Tel Aviv"], ["Group size", "5–25 participants"], ["Language", "Hebrew & English"]]} />

        <h3 className="mt-12 font-semibold text-ink">Free quantum lectures for schools</h3>
        <div className="mt-2 grid gap-6 sm:grid-cols-[1.4fr_1fr] sm:items-start">
          <div>
            <p className="leading-relaxed">
              Free quantum lectures for middle and high schools across Israel, delivered in Hebrew, on-site at your
              school. The next generation of quantum scientists is sitting in your classroom.
            </p>
            <Checklist
              items={[
                "What is quantum computing: a clear, intuitive intro, no physics degree required",
                "Qubits, superposition and entanglement explained",
                "Coherence and decoherence: why quantum states are fragile, and powerful",
                "Future use cases, and where Israel stands in the global quantum race",
              ]}
            />
          </div>
          <Media
            media={{ src: "/images/photos/education.jpg", alt: "Students in a classroom exploring a holographic quantum model" }}
            className="aspect-[4/5]"
            sizes="(min-width: 640px) 25vw, 100vw"
          />
        </div>
        <Facts items={[["Length", "45–60 minute lecture"], ["Cost", "Completely free"], ["Audience", "Grades 7–12"]]} />
        <Button href="/contact" className="mt-8">
          Request a workshop or lecture
        </Button>
      </SplitSection>
    </>
  );
}
