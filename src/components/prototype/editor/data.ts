/**
 * PROTOTYPE (wayfinder #11) — throwaway. Seed data for the editor prototype, taken from real
 * site content. Nothing here is saved anywhere: it lives in React state and resets on reload.
 */

export type Img = { id: string; src: string; caption?: string; alt?: string };

export type Block =
  | { id: string; type: "paragraph"; text: string }
  | { id: string; type: "heading"; text: string }
  | { id: string; type: "list"; text: string }
  | { id: string; type: "image"; img?: Img }
  | { id: string; type: "math"; tex: string };

export type PubState =
  | { kind: "draft" }
  | { kind: "published"; changed: boolean }
  | { kind: "scheduled"; at: string }
  | { kind: "takenDown" };

export type EventDoc = {
  title: string;
  subtitle: string;
  dateTba: boolean;
  date: string;
  end: string;
  time: string;
  place: string;
  address: string;
  kind: string;
  role: string;
  image?: Img;
  summary: string;
  about: Block[];
  register: string;
  invite: boolean;
  gallery: Img[];
};

export type ArticleType = "News" | "Announcement" | "Insight" | "Research";

export type ArticleDoc = {
  title: string;
  type?: ArticleType;
  cover?: Img;
  authorId?: string;
  excerpt: string;
  date: string;
  slug: string;
  body: Block[];
};

export type Author = { id: string; name: string; bio?: string; photo?: string; account?: string };

export const EVENT_KINDS = [
  "Community day", "Conference", "Delegation", "Gala", "Hackathon", "Launch", "Meetup",
  "Panel", "Quantum Fellows", "Showcase", "Summit", "Workshop",
];
export const EVENT_ROLES = ["Organizer", "Co-host", "Partner", "Community partner", "Speaker", "Moderator"];

export const ARTICLE_TYPES: { key: ArticleType; official: boolean; hint: string }[] = [
  { key: "News", official: true, hint: "Community and ecosystem news" },
  { key: "Announcement", official: true, hint: "Program openings, calls, official notices" },
  { key: "Insight", official: false, hint: "Explainers and opinion" },
  { key: "Research", official: false, hint: "Research write-ups, often with math" },
];

/** The 4 profiles the import creates (#12), none with an account, plus one staff profile. */
export const SEED_AUTHORS: Author[] = [
  { id: "a1", name: "Boaz Raz, PhD", bio: "Author of “How Quantum Computing Really Works”." },
  { id: "a2", name: "Gal Bar Dea" },
  { id: "a3", name: "Dr. Alon Davidy" },
  { id: "a4", name: "Prof. Emanuele Dalla Torre", bio: "QuantyMize" },
  { id: "a5", name: "Yahel Cohen", account: "Admin" },
];

let n = 0;
export const uid = () => `id${Date.now().toString(36)}${(n++).toString(36)}`;

const ev = (f: string) => `/images/events/${f}.jpg`;
const gal = (slug: string, i: number) => `/images/events/gallery/${slug}/${String(i).padStart(2, "0")}.jpg`;

export const seedEvent = (): EventDoc => ({
  title: "Quantum Fellows: May 2026 meeting",
  subtitle: "Israel's C-level executives meet the quantum ecosystem",
  dateTba: false,
  date: "2026-05-26",
  end: "",
  time: "09:00–17:00",
  place: "Tel Aviv",
  address: "",
  kind: "Quantum Fellows",
  role: "Organizer",
  image: { id: "cover", src: ev("2026-05-26-quantum-fellows") },
  summary: "A day of lab visits and briefings for the Quantum Fellows cohort.",
  about: [
    { id: "b1", type: "paragraph", text: "The Quantum Fellows spent a day with Israel's quantum labs and startups, asking what the technology means for their organizations." },
    { id: "b2", type: "heading", text: "The day" },
    { id: "b3", type: "list", text: "Lab visits\nInvestor meeting\nRegulator briefing" },
  ],
  register: "",
  invite: true,
  gallery: Array.from({ length: 8 }, (_, i) => ({ id: `g${i}`, src: gal("fellows-may-2026", i + 1) })),
});

export const BLANK_EVENT = (): EventDoc => ({
  title: "", subtitle: "", dateTba: false, date: "", end: "", time: "", place: "", address: "",
  kind: "", role: "Organizer", summary: "", about: [{ id: uid(), type: "paragraph", text: "" }],
  register: "", invite: false, gallery: [],
});

export const seedArticle = (): ArticleDoc => ({
  title: "How Quantum Computing Really Works — Post #10: What a qubit state really is",
  type: "Research",
  cover: { id: "cover", src: ev("2025-12-01-john-martinis") },
  authorId: "a1",
  excerpt: "",
  date: "",
  slug: "how-quantum-computing-really-works-post-10",
  body: [
    { id: "p1", type: "paragraph", text: "A classical bit is 0 or 1. A qubit's state is a combination of both, written with two complex numbers:" },
    { id: "m1", type: "math", tex: "|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle,\\quad |\\alpha|^2 + |\\beta|^2 = 1" },
    { id: "p2", type: "paragraph", text: "When we measure, we get 0 with probability |α|² and 1 with probability |β|². The state itself is never observed directly." },
    { id: "h1", type: "heading", text: "Why this matters for error correction" },
    { id: "p3", type: "paragraph", text: "Because α and β are continuous, errors are continuous too — which is exactly what made people doubt quantum error correction was possible." },
  ],
});

export const BLANK_ARTICLE = (): ArticleDoc => ({
  title: "", excerpt: "", date: "", slug: "", body: [{ id: uid(), type: "paragraph", text: "" }],
});

/** Programs stay in code (#5); only their Application window lives in the database (#6). */
export type WindowRow = { id: string; name: string; open: string; close: string };
export const seedWindows = (): WindowRow[] => [
  { id: "launchpad", name: "Leap: Startups Launchpad", open: "2026-10-20", close: "2026-11-30" },
  { id: "fellows", name: "Quantum Fellows", open: "2026-11-01", close: "" },
  { id: "workshop", name: "Executive workshop for companies", open: "", close: "" },
  { id: "schools", name: "Free quantum lectures for schools", open: "2027-01-01", close: "2027-02-15" },
];

export const TODAY = "2026-12-07";

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

/** The three layouts, switched with ?variant= (also read by the server page). */
export const VARIANTS = [
  { key: "A", name: "Sidebar (Payload default) + Preview button" },
  { key: "B", name: "Side-by-side live preview" },
  { key: "C", name: "Tabs, scheduling in its own tab" },
];
