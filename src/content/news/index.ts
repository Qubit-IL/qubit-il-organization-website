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
    slug: "quantum-fellows-zurich",
    title: "Quantum Fellows go to Zurich: Follow the Qubits",
    date: "2026-11-05",
    category: "Community",
    excerpt:
      "Israeli CEOs and C-level executives spent three days at IBM Research Zurich and the ETH Zurich Quantum Center, asking one question: is our organization ready for the quantum era?",
    author: "Qubit-IL",
    media: { src: "/images/events/2026-11-02-fellows-zurich.jpg", alt: "Israel's Quantum Fellows: Follow the Qubits, Zurich 2–4 November 2026" },
  },
  {
    slug: "leap-cycle-2-open",
    title: "Leap Cycle 2 is open. Apply by 30.11.2026.",
    date: "2026-10-20",
    category: "Announcement",
    excerpt:
      "Applications for the second cycle of Leap, the quantum startup launchpad of Qubit-IL and Harel GUTS, are open until 30.11.2026. Leap is free and takes no equity.",
    author: "Qubit-IL",
    media: { src: "/images/launchpad/whiteboard-session.jpg", alt: "A founder working through the value case on a whiteboard in front of the cohort", position: "center 35%" },
  },
  {
    slug: "leap-first-cycle",
    title: "Five startups. One cohort. Leap's first cycle.",
    date: "2026-10-19",
    category: "Community",
    excerpt:
      "Eight working sessions across roughly four months at the Harel-GUTS Innovation Hub, with founders, physicists, investors and operators in the same room.",
    author: "Qubit-IL",
    media: { src: "/images/launchpad/launch-event.jpg", alt: "The Leap first-cohort slide on screen at the launch event, showing the five startups" },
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
