import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Media } from "@/components/ui/Media";
import { Button, Section, cx, type } from "@/components/ui/primitives";
import { ProgramIndex } from "@/components/programs/ProgramIndex";
import { fellows, leap, lectures, programLines, workshop, type Fact } from "@/content/programs";

export const metadata: Metadata = {
  title: "Programs",
  description: "Leap startup launchpad, Quantum Fellows executive forum, workshops for companies and free school lectures.",
};

/** A row of key facts between hairlines. */
function Specs({ items, className }: { items: Fact[]; className?: string }) {
  return (
    <dl
      className={cx(
        "grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-6",
        items.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4",
        className,
      )}
    >
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className={type.label}>{k}</dt>
          <dd className="mt-1 text-lg font-semibold">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A list with quiet dash markers. */
function List({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cx("space-y-3", className)}>
      {items.map((i) => (
        <li key={i} className={cx("relative ps-5 before:absolute before:start-0 before:top-[0.8em] before:h-px before:w-2.5 before:bg-line-strong", type.body)}>
          {i}
        </li>
      ))}
    </ul>
  );
}

function SubHeader({ title, aside }: { title: string; aside?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
      <h3 className={type.h3}>{title}</h3>
      {aside && <p className={type.small}>{aside}</p>}
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function ProgramsPage() {
  return (
    <>
      <PageHeader
        art="bloch"
        eyebrow="Programs"
        title="Ways to build, lead and learn with us"
        intro="From early-stage founders to C-level executives and high-school students: programs that help people take part in leading Israel into the quantum era."
      />

      <Section id="overview" title="Three programs, one mission" intro="Find the line that starts with you.">
        <ProgramIndex lines={programLines} />
      </Section>

      {/* Leap */}
      <Section
        id="launchpad"
        tone="surface"
        title={leap.title}
        intro={leap.intro}
        action={<Button href="/contact">Apply to Leap</Button>}
      >
        <Specs items={leap.facts} />

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:grid-rows-2">
          {leap.photos.map((p, i) => (
            <Media
              key={p.file}
              media={{ src: `/images/launchpad/${p.file}.jpg`, alt: p.alt }}
              rounded={i === 0 ? "signature" : "card"}
              className={i === 0 ? "col-span-2 aspect-[4/3] lg:row-span-2 lg:aspect-auto" : "aspect-[4/3]"}
              sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
            />
          ))}
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          <div className="rounded-media bg-canvas p-8">
            <h3 className={cx("mb-6", type.h3)}>Who we&apos;re looking for</h3>
            <List items={leap.lookingFor} />
          </div>
          <div className="rounded-media bg-canvas p-8">
            <h3 className={cx("mb-6", type.h3)}>What selected startups receive</h3>
            <List items={leap.receive} />
          </div>
        </div>

        <div className="mt-16">
          <SubHeader title="The first cohort" aside="Five startups, eight sessions, launched June 14, 2026." />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {leap.cohort.map((c) => (
              <li key={c.name} className="flex flex-col rounded-card bg-canvas p-6">
                <p className={type.h4}>{c.name}</p>
                <p className={cx("mt-2", type.small)}>{c.domain}</p>
                <p className={cx("mt-auto pt-4", type.meta)}>{c.founders}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Button href="/news/leap-first-cycle" variant="ghost">
              See the first cycle
            </Button>
          </div>
        </div>

        <div className="theme-dark mt-16 grid gap-10 rounded-media bg-panel p-8 sm:p-12 lg:grid-cols-[5fr_7fr]">
          <div>
            <h3 className={type.h2}>How to apply</h3>
            <p className={cx("mt-4", type.body)}>{leap.note}</p>
            <Button href="/contact" className="mt-8">
              Apply to Leap
            </Button>
          </div>
          <ol className="space-y-5">
            {leap.apply.map((a, i) => (
              <li key={a} className="grid grid-cols-[2.5rem_1fr] gap-2">
                <span className="font-mono text-sm text-subtle">{pad(i + 1)}</span>
                <span className={type.body}>{a}</span>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* Quantum Fellows */}
      <Section
        id="fellows"
        title={fellows.title}
        intro={fellows.intro}
        action={<Button href="/contact">Apply now</Button>}
      >
        <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
          <video
            className="aspect-video w-full rounded-media bg-surface object-cover object-top"
            src="/video/quantum-fellows.mp4"
            poster="/images/photos/quantum-fellows.jpg"
            controls
            playsInline
            preload="none"
            aria-label="Israel Quantum Fellows program video"
          />
          <div className="flex flex-col rounded-media bg-surface p-8">
            <h3 className={type.h3}>Who sits at the table</h3>
            <p className={cx("mt-3", type.small)}>{fellows.table}</p>
            <p className={cx("mt-auto pt-8", type.label)}>Sectors represented include</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {fellows.sectors.map((s) => (
                <li key={s} className="rounded-card border border-line-strong px-3 py-1.5 text-sm font-semibold">
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16">
          <SubHeader title="Ten high-level meetings a year" aside="Built around three formats." />
          <ol className="grid gap-6 md:grid-cols-3">
            {fellows.formats.map((f, i) => (
              <li key={f.title} className="border-t border-line-strong pt-6">
                <span className="font-mono text-sm text-subtle">{pad(i + 1)}</span>
                <h4 className={cx("mt-3", type.h3)}>{f.title}</h4>
                <p className={cx("mt-2", type.small)}>{f.body}</p>
              </li>
            ))}
          </ol>
          <p className={cx("mt-10", type.meta)}>
            Program manager: {fellows.manager}. Membership is by application and reserved for CEOs and C-level executives.
          </p>
          <div className="mt-6">
            <Button href="/news/quantum-fellows-zurich" variant="ghost">
              Fellows #4 in Zurich
            </Button>
          </div>
        </div>
      </Section>

      {/* Workshops & school lectures */}
      <Section
        id="education"
        tone="surface"
        title="Workshops & school lectures"
        intro="Quantum literacy for every level: a hands-on workshop for leadership teams, and free lectures for students in grades 7–12."
      >
        <div id="workshops" className="scroll-mt-24">
          <SubHeader title={workshop.title} aside="With Deloitte" />
          <p className={cx("max-w-3xl", type.body)}>{workshop.intro}</p>
          <Specs items={workshop.facts} className="mt-8" />

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workshop.stages.map((s, i) => (
              <li key={s.title} className="relative rounded-card bg-canvas p-6">
                <span className="font-mono text-sm text-subtle">Stage {pad(i + 1)}</span>
                <h4 className={cx("mt-3", type.h4)}>{s.title}</h4>
                <p className={cx("mt-2", type.small)}>{s.body}</p>
              </li>
            ))}
          </ol>
          <Button href="/contact" className="mt-8">
            Request a workshop
          </Button>
        </div>

        <div id="schools" className="mt-16 scroll-mt-24 border-t border-line pt-16">
          <SubHeader title={lectures.title} aside="In person · Hebrew" />
          <div className="grid gap-10 lg:grid-cols-[5fr_7fr]">
            <div>
              <p className={type.body}>{lectures.intro}</p>
              <Media
                media={{ src: "/images/photos/education.jpg", alt: "Students in a classroom exploring a holographic quantum model" }}
                className="mt-8 aspect-[4/3]"
                sizes="(min-width: 1024px) 40vw, 100vw"
              />
            </div>
            <div>
              <p className={cx("mb-4", type.label)}>An hour that sticks with them</p>
              <ol className="grid gap-x-8 sm:grid-cols-2">
                {lectures.topics.map(([t, d], i) => (
                  <li key={t} className="grid grid-cols-[2.5rem_1fr] border-t border-line py-4">
                    <span className="font-mono text-sm text-subtle">{pad(i + 1)}</span>
                    <span>
                      <span className={type.h4}>{t}</span>
                      <span className={cx("mt-1 block", type.small)}>{d}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <Specs items={lectures.facts} className="mt-12" />
          <Button href="/contact" className="mt-8">
            Request a lecture
          </Button>
        </div>
      </Section>
    </>
  );
}
