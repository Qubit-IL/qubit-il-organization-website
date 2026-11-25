/**
 * News registry. To publish a post:
 *   1. Create `src/content/news/<slug>.mdx` with the article body (Markdown).
 *   2. Add an entry below with the same slug.
 * Newest posts are shown first automatically.
 */
import type { MediaSpec } from "@/components/ui/Media";

export type Post = {
  slug: string;
  title: string;
  /** ISO date, e.g. "2026-11-02" */
  date: string;
  category: "Announcement" | "Research" | "Community" | "Education";
  excerpt: string;
  author: string;
  media: MediaSpec;
};

const posts: Post[] = [
  {
    slug: "community-lab-opens",
    title: "Our new community lab opens its doors",
    date: "2026-11-02",
    category: "Announcement",
    excerpt:
      "A shared space where students and researchers can get hands-on experience with quantum hardware, built together with partner universities.",
    author: "Communications team",
    media: { alt: "Inside the community quantum lab", motif: "chip", tone: "blue" },
  },
  {
    slug: "why-error-correction-matters",
    title: "Why error correction is the key to useful quantum computers",
    date: "2026-10-14",
    category: "Research",
    excerpt:
      "Physical qubits are noisy. Here is an accessible look at how logical qubits and error correction make large-scale quantum computing possible.",
    author: "Research committee",
    media: { alt: "Array of qubits", motif: "lattice", tone: "blue" },
  },
  {
    slug: "fellowship-cohort-2026",
    title: "Meet our 2026 fellowship cohort",
    date: "2026-09-20",
    category: "Community",
    excerpt: "Twelve students from eight countries join this year's quantum fellowship program.",
    author: "Programs team",
    media: { alt: "Fellows gathered at orientation", motif: "waves", tone: "violet" },
  },
];

export function getAllPosts(): Post[] {
  return [...posts].sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
}
