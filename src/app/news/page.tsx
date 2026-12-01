import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, getAllPosts } from "@/content/news";
import { PageHeader } from "@/components/ui/PageHeader";
import { Media } from "@/components/ui/Media";
import { MediaCard } from "@/components/ui/MediaCard";
import { Button, Chevron, Section, cx, type } from "@/components/ui/primitives";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "News & insights",
  description: "Announcements, research explainers and community stories.",
};

export default function NewsPage() {
  const [latest, ...rest] = getAllPosts();
  return (
    <>
      <PageHeader
        art="wave"
        eyebrow="News & insights"
        title="What's happening in our community"
        intro="Announcements, research explainers and stories from the people moving quantum technology forward."
      />

      <Section id="latest" title="Latest">
        {latest && (
          <Link href={`/news/${latest.slug}`} className="group grid overflow-hidden rounded-media lg:grid-cols-[5fr_7fr]">
            <div className="theme-dark flex flex-col justify-center bg-panel p-8 sm:p-12">
              <p className={type.meta}>
                {latest.category} · {formatDate(latest.date)}
              </p>
              <h3 className={cx("mt-3", type.h2)}>{latest.title}</h3>
              <p className={cx("mt-4", type.body)}>{latest.excerpt}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-accent">
                Read the story
                <Chevron className="transition-transform group-hover:translate-x-0.5" />
              </span>
            </div>
            <Media
              media={latest.media}
              rounded="none"
              priority
              className="min-h-64 lg:min-h-[440px]"
              sizes="(min-width: 1024px) 58vw, 100vw"
            />
          </Link>
        )}

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post) => (
            <MediaCard
              key={post.slug}
              title={post.title}
              body={post.excerpt}
              media={post.media}
              meta={`${post.category} · ${formatDate(post.date)}`}
              link={{ label: "Read more", href: `/news/${post.slug}` }}
            />
          ))}
          <div className="theme-highlight-soft flex flex-col rounded-card bg-highlight-soft p-8">
            <p className={type.label}>Every week</p>
            <h3 className={cx("mt-2", type.h3)}>The quantum newsletter</h3>
            <p className={cx("mt-2", type.small)}>
              Our curated newsletter covering the latest in quantum technology, research and innovation.
            </p>
            <div className="mt-auto flex flex-wrap gap-3 pt-6">
              <Button href={site.newsletterUrl}>Subscribe</Button>
              <Button href="https://www.youtube.com/@QubitIL" variant="ghost">
                Talks on YouTube
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
