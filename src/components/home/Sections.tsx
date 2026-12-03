import { mission, nextSteps, platform, series, spotlight, whatsNew } from "@/content/home";
import { Button, Section, TextLink, cx, type } from "@/components/ui/primitives";
import { Card, FeatureCard, MediaPanel } from "@/components/ui/blocks";
import { Media } from "@/components/ui/Media";
import { MediaCard } from "@/components/ui/MediaCard";

/*
 * Every home section uses the same skeleton: <Section> (title, intro, optional action) followed by
 * one content block. Card grids are always 3 columns with gap-6.
 */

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
      <div className="grid gap-6 md:grid-cols-2">
        {platform.cards.map((card) => (
          <Card key={card.title} as="article" role="panel">
            <h3 className={type.h3}>{card.title}</h3>
            <p className={cx("mt-2", type.body)}>{card.body}</p>
            <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              {card.links.map((l) => (
                <li key={l.href}>
                  <TextLink href={l.href}>{l.label}</TextLink>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Section>
  );
}

export function WhatsNew() {
  const { featured, tiles } = whatsNew;
  return (
    <Section id="news" title={whatsNew.title} action={<TextLink href="/news">All news</TextLink>}>
      <FeatureCard
        href={featured.link.href}
        title={featured.title}
        body={featured.body}
        cta={featured.link.label}
        media={featured.media}
      />

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Media media={tiles.media} rounded="card" className="min-h-64" sizes="(min-width: 768px) 33vw, 100vw" />
        <Card href={tiles.strong.link.href} tone="highlight" cta={tiles.strong.link.label} className="min-h-64">
          <h3 className={type.h3}>{tiles.strong.title}</h3>
        </Card>
        <Card href={tiles.soft.link.href} tone="highlight-soft" cta={tiles.soft.link.label} className="min-h-64">
          <h3 className={type.h3}>{tiles.soft.title}</h3>
          <p className={cx("mt-2", type.small)}>{tiles.soft.body}</p>
        </Card>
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
      <MediaPanel media={spotlight.media} items={spotlight.details} />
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
