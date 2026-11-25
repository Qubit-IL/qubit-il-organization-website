import { mission, nextSteps, platform, series, spotlight, whatsNew } from "@/content/home";
import { Button, Container, SectionHeader, TextLink } from "@/components/ui/primitives";
import { Media } from "@/components/ui/Media";
import { MediaCard } from "@/components/ui/MediaCard";

export function Mission() {
  return (
    <section aria-labelledby="mission-title" className="py-20 sm:py-28">
      <Container>
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-accent">{mission.eyebrow}</p>
          <h2 id="mission-title" className="text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-[2.75rem]">
            {mission.title}
          </h2>
          <p className="mt-5 text-pretty leading-relaxed text-muted">{mission.body}</p>
        </div>
        <Media media={mission.media} className="mt-14 aspect-[16/9] sm:aspect-[2.4/1]" sizes="(min-width: 1200px) 1140px, 100vw" />
      </Container>
    </section>
  );
}

export function Platform() {
  return (
    <section aria-labelledby="platform-title" className="pb-20 sm:pb-28">
      <Container className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 id="platform-title" className="text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem]">
            {platform.title}
          </h2>
          <p className="mt-4 font-medium">{platform.lead}</p>
          <p className="mt-4 max-w-lg leading-relaxed text-muted">{platform.body}</p>
          <Button href={platform.cta.href} className="mt-7">
            {platform.cta.label}
          </Button>
        </div>
        <div className="grid content-start gap-4 sm:grid-cols-2">
          {platform.cards.map((card) => (
            <article key={card.title} className="rounded-card bg-surface p-6">
              <h3 className="font-semibold">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{card.body}</p>
              <ul className="mt-5 space-y-1.5">
                {card.links.map((l) => (
                  <li key={l.href}>
                    <TextLink href={l.href} className="text-[13px] font-medium">
                      {l.label}
                    </TextLink>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function WhatsNew() {
  const { featured, tiles } = whatsNew;
  return (
    <section aria-labelledby="news-title" className="pb-20 sm:pb-28">
      <Container>
        <h2 id="news-title" className="mb-10 text-3xl font-semibold tracking-tight sm:text-[2.5rem]">
          {whatsNew.title}
        </h2>

        <article className="grid overflow-hidden lg:grid-cols-[5fr_7fr]">
          <div className="theme-dark flex flex-col justify-center bg-feature p-8 sm:p-12">
            <h3 className="text-balance text-2xl font-semibold leading-snug sm:text-3xl">{featured.title}</h3>
            <p className="mt-4 text-sm leading-relaxed text-ink/85">{featured.body}</p>
            <Button href={featured.link.href} className="mt-7 self-start">
              {featured.link.label}
            </Button>
          </div>
          <Media media={featured.media} rounded="none" className="min-h-64 lg:min-h-[400px]" />
        </article>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Media media={tiles.media} rounded="none" className="min-h-56" sizes="(min-width: 768px) 33vw, 100vw" />
          <article className="theme-brand flex min-h-56 flex-col justify-center bg-brand p-8">
            <h3 className="text-balance text-xl font-semibold leading-snug">{tiles.strong.title}</h3>
            <TextLink href={tiles.strong.link.href} className="mt-5">
              {tiles.strong.link.label}
            </TextLink>
          </article>
          <article className="theme-soft flex min-h-56 flex-col justify-center bg-brand-soft p-8">
            <h3 className="text-xl font-semibold">{tiles.soft.title}</h3>
            <p className="mt-4 text-sm leading-relaxed">{tiles.soft.body}</p>
            <TextLink href={tiles.soft.link.href} className="mt-5">
              {tiles.soft.link.label}
            </TextLink>
          </article>
        </div>
      </Container>
    </section>
  );
}

export function Series() {
  return (
    <section aria-labelledby="series-title" className="pb-20 sm:pb-28">
      <Container>
        <SectionHeader eyebrow={series.eyebrow} title={series.title} intro={series.intro}>
          <Button href={series.cta.href}>{series.cta.label}</Button>
        </SectionHeader>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {series.items.map((item) => (
            <MediaCard key={item.title} {...item} />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Spotlight() {
  return (
    <section aria-labelledby="spotlight-title" className="pb-20 sm:pb-28">
      <Container>
        <Media media={spotlight.media} className="aspect-[16/9] sm:aspect-[2.6/1]" sizes="(min-width: 1200px) 1140px, 100vw" />
        <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:items-start">
          <div className="order-2 lg:order-1">
            <p className="max-w-md leading-relaxed text-muted">{spotlight.body}</p>
            <Button href={spotlight.cta.href} className="mt-7">
              {spotlight.cta.label}
            </Button>
          </div>
          <h2
            id="spotlight-title"
            className="order-1 text-balance text-3xl font-semibold leading-tight tracking-tight sm:text-[2.5rem] lg:order-2"
          >
            {spotlight.title}
          </h2>
        </div>
      </Container>
    </section>
  );
}

export function NextSteps() {
  return (
    <section aria-labelledby="next-title" className="pb-20 sm:pb-28">
      <Container>
        <h2 id="next-title" className="text-3xl font-semibold tracking-tight sm:text-[2.5rem]">
          {nextSteps.title}
        </h2>
        <p className="mt-3 max-w-2xl text-muted">{nextSteps.intro}</p>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {nextSteps.items.map((item) => (
            <MediaCard key={item.title} {...item} />
          ))}
        </div>
      </Container>
    </section>
  );
}
