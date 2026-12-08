import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/ui/PageHeader";
import { LogoGrid } from "@/components/ui/LogoGrid";
import { Button, ExternalIcon, LinkLabel, Section, cx, externalProps, type } from "@/components/ui/primitives";
import { MediaPanel, SubSection, cardRoles } from "@/components/ui/blocks";
import { join, mission } from "@/content/about";
import { getTeam } from "@/payload/queries/cached";
import type { TeamCard as Person } from "@/payload/queries/team-members";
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
        src={person.photo.url}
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
    <a href={person.linkedin} {...externalProps(person.linkedin)} className={cx("group block", className)}>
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

/** Large horizontal card for the CEO and chair: a `panel` (two across), portrait on the left. */
function LeaderCard({ person }: { person: Person }) {
  return (
    <PersonLink person={person} className={cx("overflow-hidden bg-surface", cardRoles.panel.radius)}>
      <div className="grid min-h-44 grid-cols-[8.5rem_1fr] sm:min-h-56 sm:grid-cols-[14rem_1fr]">
        <Portrait person={person} sizes="(min-width: 640px) 224px, 136px" className="h-full" />
        <div className={cx("flex flex-col", cardRoles.card.pad, "sm:p-8")}>
          <p className={type.label}>{person.title}</p>
          <p className={cx("mt-1 group-hover:text-accent", type.h3)}>{person.name}</p>
          {person.linkedin && (
            <LinkLabel external className="mt-auto pt-6">
              LinkedIn
            </LinkLabel>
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
      {person.title && <p className={type.meta}>{person.title}</p>}
    </PersonLink>
  );
}

export default async function AboutPage() {
  const { leadership, board, team } = await getTeam();
  return (
    <>
      <PageHeader
        art="fridge"
        eyebrow="About us"
        title="Building Israel's quantum future through community, education, and innovation"
        intro="Qubit-IL is Israel's leading quantum technology community, bringing together researchers, entrepreneurs, students, and industry leaders to accelerate the development and adoption of quantum technologies."
      />

      <Section id="mission" title={mission.title} intro={mission.intro}>
        <MediaPanel media={mission.media} kind="definition" items={mission.values.map((v) => [v.title, v.body] as const)} />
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

        <SubSection title="Board members" aside="The experienced leaders guiding our vision and strategy." divider>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
            {board.map((p) => (
              <li key={p.name}>
                <PersonCard person={p} sizes="(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw" />
              </li>
            ))}
          </ul>
        </SubSection>

        <SubSection title="Our team" aside="The people behind the scenes keeping our community thriving." divider>
          <ul className="grid grid-cols-3 gap-x-6 gap-y-8 sm:grid-cols-4 lg:grid-cols-8">
            {team.map((p) => (
              <li key={p.name}>
                <PersonCard person={p} sizes="(min-width: 1024px) 140px, (min-width: 640px) 25vw, 33vw" />
              </li>
            ))}
          </ul>
        </SubSection>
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
