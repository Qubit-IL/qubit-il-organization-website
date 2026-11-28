import Link from "next/link";
import { mission, nextSteps, platform, series, spotlight, stats, whatsNew } from "@/content/home";
import { Button, Chevron, ExternalIcon, Section, TextLink, type } from "@/components/ui/primitives";
import { Media } from "@/components/ui/Media";
import { MediaCard } from "@/components/ui/MediaCard";

/*
 * Every home section uses the same skeleton: <Section> (title, intro, optional action) followed by
 * one content block. Card grids are always 3 columns with gap-6.
 */

const isExternal = (href: string) => /^https?:\/\//.test(href);
const extProps = (href: string) => (isExternal(href) ? { target: "_blank", rel: "noreferrer" } : {});

/** Link label at the bottom of a tile, matching TextLink but rendered inside an already-clickable tile. */
function TileLink({ label, href }: { label: string; href: string }) {
  return (
    <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-accent">
      {label}
      {isExternal(href) ? <ExternalIcon /> : <Chevron className="transition-transform group-hover:translate-x-0.5" />}
    </span>
  );
}

export function Mission() {
  return (
    <Section
      id="mission"
      align="center"
      title={mission.title}
      intro={mission.body}
      action={<TextLink href="/about">About Qubit-IL</TextLink>}
    >
      <Media media={mission.media} className="aspect-[16/9] sm:aspect-[2.4/1]" sizes="(min-width: 1360px) 1280px, 100vw" />
    </Section>
  );
}

export function Platform() {
  return (
    <Section
      id="platform"
      title={platform.title}
      intro={platform.body}
      action={<Button href={platform.cta.href}>{platform.cta.label}</Button>}
    >
      <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {stats.map(([value, label]) => (
          <div key={label} className="flex flex-col border-t border-line pt-5">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="order-first text-4xl font-semibold tracking-tight sm:text-5xl">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {platform.cards.map((card) => (
          <article key={card.title} className="rounded-card bg-surface p-8">
            <h3 className={type.h3}>{card.title}</h3>
            <p className="mt-2 leading-relaxed text-muted">{card.body}</p>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {card.links.map((l) => (
                <li key={l.href}>
                  <TextLink href={l.href}>{l.label}</TextLink>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function WhatsNew() {
  const { featured, tiles } = whatsNew;
  return (
    <Section id="news" title={whatsNew.title} action={<TextLink href="/news">All news</TextLink>}>
      <Link href={featured.link.href} className="group grid overflow-hidden rounded-media lg:grid-cols-[5fr_7fr]">
        <div className="theme-dark flex flex-col justify-center bg-feature p-8 sm:p-12">
          <h3 className="text-balance text-2xl font-semibold leading-snug sm:text-3xl">{featured.title}</h3>
          <p className="mt-4 leading-relaxed text-muted">{featured.body}</p>
          <TileLink label={featured.link.label} href={featured.link.href} />
        </div>
        <Media media={featured.media} rounded="none" className="min-h-64 lg:min-h-[420px]" />
      </Link>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Media media={tiles.media} rounded="card" className="min-h-64" sizes="(min-width: 768px) 33vw, 100vw" />
        <Link href={tiles.strong.link.href} className="theme-brand group flex min-h-64 flex-col rounded-card bg-brand p-8">
          <h3 className={type.h3}>{tiles.strong.title}</h3>
          <TileLink label={tiles.strong.link.label} href={tiles.strong.link.href} />
        </Link>
        <Link
          href={tiles.soft.link.href}
          {...extProps(tiles.soft.link.href)}
          className="theme-soft group flex min-h-64 flex-col rounded-card bg-brand-soft p-8"
        >
          <h3 className={type.h3}>{tiles.soft.title}</h3>
          <p className="mt-2 text-sm leading-relaxed">{tiles.soft.body}</p>
          <TileLink label={tiles.soft.link.label} href={tiles.soft.link.href} />
        </Link>
      </div>
    </Section>
  );
}

export function Series() {
  return (
    <Section
      id="series"
      title={series.title}
      intro={series.intro}
      action={
        <Button href={series.cta.href} variant="ghost">
          {series.cta.label}
        </Button>
      }
    >
      <div className="grid gap-6 md:grid-cols-3">
        {series.items.map((item) => (
          <MediaCard key={item.title} {...item} />
        ))}
      </div>
    </Section>
  );
}

export function Spotlight() {
  return (
    <Section
      id="spotlight"
      title={spotlight.title}
      intro={spotlight.body}
      action={<Button href={spotlight.cta.href}>{spotlight.cta.label}</Button>}
    >
      <div className="grid gap-6 lg:grid-cols-[7fr_5fr]">
        <Media media={spotlight.media} className="aspect-[16/9]" sizes="(min-width: 1024px) 60vw, 100vw" />
        <dl className="grid content-start divide-y divide-line rounded-media bg-surface px-8">
          {spotlight.details.map(([k, v]) => (
            <div key={k} className="py-6">
              <dt className="text-sm text-subtle">{k}</dt>
              <dd className="mt-1 text-lg font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}

export function NextSteps() {
  return (
    <Section id="next" title={nextSteps.title} intro={nextSteps.intro}>
      <div className="grid gap-6 md:grid-cols-3">
        {nextSteps.items.map((item) => (
          <MediaCard key={item.title} {...item} />
        ))}
      </div>
    </Section>
  );
}
