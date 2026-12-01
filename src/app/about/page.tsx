import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { Media } from "@/components/ui/Media";
import { LogoGrid } from "@/components/ui/LogoGrid";
import { Button, ExternalIcon, Section, cx, type } from "@/components/ui/primitives";
import { board, join, leadership, mission, team, type Person } from "@/content/about";
import { companies, partners } from "@/content/ecosystem";

export const metadata: Metadata = {
  title: "About us",
  description: "Qubit-IL's mission, values, team and board, advancing Israel's quantum technology ecosystem.",
};

/** Square portrait. Shown in grayscale so mixed photo styles read as one set; color returns on hover. */
function Portrait({ person, sizes, className }: { person: Person; sizes: string; className?: string }) {
  return (
    <div className={cx("relative overflow-hidden bg-surface-2", className ?? "aspect-square")}>
      <Image
        src={person.photo}
        alt=""
        fill
        sizes={sizes}
        className="object-cover object-[center_25%] grayscale transition duration-300 group-hover:scale-[1.03] group-hover:grayscale-0"
      />
    </div>
  );
}

/** Wraps a person in a LinkedIn link when there is one. */
function PersonLink({ person, className, children }: { person: Person; className?: string; children: React.ReactNode }) {
  return person.linkedin ? (
    <a href={person.linkedin} target="_blank" rel="noreferrer" className={cx("group block", className)}>
      {children}
    </a>
  ) : (
    <div className={cx("group block", className)}>{children}</div>
  );
}

function Name({ person, className }: { person: Person; className?: string }) {
  return (
    <p className={cx("flex items-center gap-1.5 group-hover:text-accent", className)}>
      {person.name}
      {person.linkedin && <ExternalIcon className="opacity-0 transition-opacity group-hover:opacity-100" />}
    </p>
  );
}

/** Large horizontal card for the CEO and chair. */
function LeaderCard({ person }: { person: Person }) {
  return (
    <PersonLink person={person} className="overflow-hidden rounded-media bg-surface">
      <div className="grid min-h-44 grid-cols-[8.5rem_1fr] sm:min-h-56 sm:grid-cols-[14rem_1fr]">
        <Portrait person={person} sizes="(min-width: 640px) 224px, 136px" className="h-full" />
        <div className="flex flex-col p-6 sm:p-8">
          <p className={type.label}>{person.role}</p>
          <p className={cx("mt-1 group-hover:text-accent", type.h3)}>{person.name}</p>
          {person.linkedin && (
            <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-accent">
              LinkedIn
              <ExternalIcon />
            </span>
          )}
        </div>
      </div>
    </PersonLink>
  );
}

/** Portrait on top, name and optional role below. */
function PersonCard({ person, sizes }: { person: Person; sizes: string }) {
  return (
    <PersonLink person={person}>
      <Portrait person={person} sizes={sizes} className="aspect-square rounded-card" />
      <Name person={person} className={cx("mt-3", type.h4)} />
      {person.role && <p className={type.meta}>{person.role}</p>}
    </PersonLink>
  );
}

function Group({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="mt-16 border-t border-line pt-10">
      <div className="mb-8 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-2">
        <h3 className={type.h3}>{title}</h3>
        <p className={type.small}>{intro}</p>
      </div>
      {children}
    </div>
  );
}

export default function AboutPage() {
  return (
    <>
      <PageHeader
        art="fridge"
        eyebrow="About us"
        title="Building Israel's quantum future through community, education, and innovation"
        intro="Qubit-IL is Israel's leading quantum technology community, bringing together researchers, entrepreneurs, students, and industry leaders to accelerate the development and adoption of quantum technologies."
      />

      <Section id="mission" title={mission.title} intro={mission.intro}>
        <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
          <Media media={mission.media} className="aspect-[16/10] lg:aspect-auto lg:min-h-full" sizes="(min-width: 1024px) 60vw, 100vw" />
          <dl className="grid content-center divide-y divide-line rounded-media bg-surface px-8">
            {mission.values.map((v) => (
              <div key={v.title} className="py-7">
                <dt className={type.h4}>{v.title}</dt>
                <dd className={cx("mt-2", type.small)}>{v.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section
        id="team"
        title="Who's who"
        intro="Meet the dedicated minds working together to shape and grow our community."
      >
        <div className="grid gap-6 md:grid-cols-2">
          {leadership.map((p) => (
            <LeaderCard key={p.name} person={p} />
          ))}
        </div>

        <Group title="Board members" intro="The experienced leaders guiding our vision and strategy.">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
            {board.map((p) => (
              <li key={p.name}>
                <PersonCard person={p} sizes="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw" />
              </li>
            ))}
          </ul>
        </Group>

        <Group title="Our team" intro="The people behind the scenes keeping our community thriving.">
          <ul className="grid grid-cols-3 gap-x-6 gap-y-8 sm:grid-cols-4 lg:grid-cols-8">
            {team.map((p) => (
              <li key={p.name}>
                <PersonCard person={p} sizes="(min-width: 1024px) 140px, (min-width: 640px) 25vw, 33vw" />
              </li>
            ))}
          </ul>
        </Group>
      </Section>

      <Section
        id="partners"
        tone="surface"
        title="Partners & members"
        intro="Our members and partners share the conviction that quantum technology is a national opportunity. They invest in the ecosystem: supporting programs, opening doors, and connecting research, industry, and government."
      >
        <LogoGrid
          groups={[
            { title: "Partners", orgs: partners },
            { title: "Members", orgs: companies.filter((c) => c.member) },
          ]}
        />
      </Section>

      <Section
        id="join"
        align="center"
        title={join.title}
        intro={join.intro}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button href="/contact">Get involved</Button>
            <Button href="/events" variant="ghost">
              View events
            </Button>
          </div>
        }
      />
    </>
  );
}
