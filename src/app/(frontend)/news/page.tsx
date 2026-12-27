import type { Metadata } from "next";
import { columns } from "@/content/columns";
import { formatDate, getAllPosts } from "@/content/news";
import { PageHeader } from "@/components/ui/PageHeader";
import { MediaCard } from "@/components/ui/MediaCard";
import { Card, FeatureCard } from "@/components/ui/blocks";
import { Button, Section, cx, type } from "@/components/ui/primitives";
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
          <FeatureCard
            href={`/news/${latest.slug}`}
            meta={`${latest.category} · ${formatDate(latest.date)}`}
            title={latest.title}
            body={latest.excerpt}
            cta="Read the story"
            media={latest.media}
            priority
          />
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
          <Card
            tone="highlight-soft"
            footer={
              <div className="flex flex-wrap gap-3">
                <Button href={site.newsletterUrl}>Subscribe</Button>
                <Button href="https://www.youtube.com/@QubitIL" variant="ghost">
                  Talks on YouTube
                </Button>
              </div>
            }
          >
            <p className={type.label}>Every week</p>
            <h3 className={cx("mt-2", type.h3)}>The quantum newsletter</h3>
            <p className={cx("mt-2", type.small)}>
              Our curated newsletter covering the latest in quantum technology, research and innovation.
            </p>
          </Card>
        </div>
      </Section>

      <Section
        id="columns"
        tone="surface"
        title="Our community in Geektime"
        intro="Columns by people from Israel's quantum community, in Hebrew."
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {columns.map((column) => (
            <Card key={column.href} tone="canvas" href={column.href} cta="Read on Geektime">
              <p className={type.label}>{formatDate(column.date)}</p>
              <h3 lang="he" dir="rtl" className={cx("mt-3 text-right", type.h3)}>
                {column.title}
              </h3>
              <p className={cx("mt-3", type.small)}>{column.summary}</p>
              <p className={cx("mt-4", type.label)}>{column.author}</p>
              <p className={type.small}>{column.role}</p>
            </Card>
          ))}
        </div>
      </Section>
    </>
  );
}
