import type { Metadata } from "next";
import { formatDate, getAllPosts } from "@/content/news";
import { PageHeader } from "@/components/ui/PageHeader";
import { Container, layout } from "@/components/ui/primitives";
import { MediaCard } from "@/components/ui/MediaCard";

export const metadata: Metadata = {
  title: "News & insights",
  description: "Announcements, research explainers and community stories.",
};

export default function NewsPage() {
  const posts = getAllPosts();
  return (
    <>
      <PageHeader
        eyebrow="News & insights"
        title="What's happening in our community"
        intro="Announcements, research explainers and stories from the people moving quantum technology forward."
      />
      <Container className={layout.section}>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <MediaCard
              key={post.slug}
              title={post.title}
              body={post.excerpt}
              media={post.media}
              meta={`${post.category} · ${formatDate(post.date)}`}
              link={{ label: "Read more", href: `/news/${post.slug}` }}
            />
          ))}
        </div>
      </Container>
    </>
  );
}
