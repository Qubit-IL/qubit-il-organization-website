import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { Media } from "@/components/ui/Media";
import { Button, Section, cx, pad, type } from "@/components/ui/primitives";
import { Card, DashList, Facts, SubSection, Tag } from "@/components/ui/blocks";
import { ProgramIndex } from "@/components/programs/ProgramIndex";
import { fellows, leap, lectures, programLines, workshop } from "@/content/programs";

export const metadata: Metadata = {
  title: "Programs",
  description: "Leap startup launchpad, Quantum Fellows executive forum, workshops for companies and free school lectures.",
};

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
        action={leap.applicationsOpen && <Button href="/contact">Apply to Leap</Button>}
      >
        <Facts layout="row" items={leap.facts} />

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
          <Card role="panel" tone="canvas">
            <h3 className={cx("mb-6", type.h3)}>Who we&apos;re looking for</h3>
            <DashList items={leap.lookingFor} />
          </Card>
          <Card role="panel" tone="canvas">
            <h3 className={cx("mb-6", type.h3)}>What selected startups receive</h3>
            <DashList items={leap.receive} />
          </Card>
        </div>

        <SubSection title="The first cohort" aside="Five startups, eight sessions, launched June 14, 2026.">
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {leap.cohort.map((c) => (
              <Card key={c.name} as="li" tone="canvas" footer={<p className={type.meta}>{c.founders}</p>}>
                <p className={type.h4}>{c.name}</p>
                <p className={cx("mt-2", type.small)}>{c.domain}</p>
              </Card>
            ))}
          </ul>
          <Button href="/news/leap-first-cycle" variant="ghost" className="mt-8">
            See the first cycle
          </Button>
        </SubSection>

        {leap.applicationsOpen && (
          <Card role="feature" tone="dark" className="mt-16">
            <div className="grid gap-10 lg:grid-cols-[5fr_7fr]">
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
                    <span className={type.mono}>{pad(i + 1)}</span>
                    <span className={type.body}>{a}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Card>
        )}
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
          <Card role="panel">
            <h3 className={type.h3}>Who sits at the table</h3>
            <p className={cx("mt-3", type.small)}>{fellows.table}</p>
            <p className={cx("mt-auto pt-8", type.label)}>Sectors represented include</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {fellows.sectors.map((s) => (
                <li key={s}>
                  <Tag>{s}</Tag>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <SubSection title="Ten high-level meetings a year" aside="Built around three formats.">
          <ol className="grid gap-6 md:grid-cols-3">
            {fellows.formats.map((f, i) => (
              <li key={f.title} className="border-t border-line-strong pt-6">
                <span className={type.mono}>{pad(i + 1)}</span>
                <h4 className={cx("mt-3", type.h3)}>{f.title}</h4>
                <p className={cx("mt-2", type.small)}>{f.body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Button href="/news/quantum-fellows-zurich" variant="ghost">
              Fellows #4 in Zurich
            </Button>
            <p className={type.meta}>
              Program manager: {fellows.manager}. Membership is by application and reserved for CEOs and C-level executives.
            </p>
          </div>
        </SubSection>
      </Section>

      {/* Workshops & school lectures */}
      <Section
        id="education"
        tone="surface"
        title="Workshops & school lectures"
        intro="Quantum literacy for every level: a hands-on workshop for leadership teams, and free lectures for students in grades 7–12."
      >
        <SubSection id="workshops" title={workshop.title} aside="With Deloitte">
          <p className={cx("max-w-3xl", type.body)}>{workshop.intro}</p>
          <Facts layout="row" items={workshop.facts} className="mt-8" />

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {workshop.stages.map((s, i) => (
              <Card key={s.title} as="li" tone="canvas">
                <span className={type.mono}>Stage {pad(i + 1)}</span>
                <h4 className={cx("mt-3", type.h4)}>{s.title}</h4>
                <p className={cx("mt-2", type.small)}>{s.body}</p>
              </Card>
            ))}
          </ol>
          <Button href="/contact" className="mt-8">
            Request a workshop
          </Button>
        </SubSection>

        <SubSection id="schools" title={lectures.title} aside="In person · Hebrew" divider>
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
                    <span className={type.mono}>{pad(i + 1)}</span>
                    <span>
                      <span className={type.h4}>{t}</span>
                      <span className={cx("mt-1 block", type.small)}>{d}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <Facts layout="row" items={lectures.facts} className="mt-12" />
          <Button href="/contact" className="mt-8">
            Request a lecture
          </Button>
        </SubSection>
      </Section>
    </>
  );
}
