import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { formatDate, getAllPosts, getPost } from "@/content/news";
import { Container, Eyebrow, TextLink } from "@/components/ui/primitives";
import { Media } from "@/components/ui/Media";

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/news/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: { type: "article", title: post.title, description: post.excerpt, publishedTime: post.date },
  };
}

export default function PostPage({ params }: PageProps<"/news/[slug]">) {
  return (
    <article>
      <Container className="pt-14 sm:pt-20">
        <TextLink href="/news" className="[&>svg]:order-first [&>svg]:rotate-180">
          All news
        </TextLink>
      </Container>
      <Suspense fallback={<PostSkeleton />}>
        <PostContent params={params} />
      </Suspense>
    </article>
  );
}

async function PostContent({ params }: { params: PageProps<"/news/[slug]">["params"] }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const { default: Body } = await import(`@/content/news/${slug}.mdx`);

  return (
    <>
      <Container className="pb-10 pt-8">
        <Eyebrow>{post.category}</Eyebrow>
        <h1 className="mt-3 max-w-4xl text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
          {post.title}
        </h1>
        <p className="mt-5 text-sm text-subtle">
          {formatDate(post.date)} · {post.author}
        </p>
      </Container>
      <Container>
        <Media media={post.media} priority className="aspect-[16/9] sm:aspect-[2.6/1]" sizes="100vw" />
      </Container>
      <Container className="py-14 sm:py-20">
        <div className="prose-site mx-auto text-lg">
          <Body />
        </div>
      </Container>
    </>
  );
}

function PostSkeleton() {
  return (
    <Container className="animate-pulse pb-20 pt-8" aria-hidden>
      <div className="h-3 w-24 rounded bg-surface" />
      <div className="mt-4 h-12 w-3/4 rounded bg-surface" />
      <div className="mt-4 h-4 w-48 rounded bg-surface" />
      <div className="mt-10 aspect-[2.6/1] rounded-card bg-surface" />
    </Container>
  );
}
