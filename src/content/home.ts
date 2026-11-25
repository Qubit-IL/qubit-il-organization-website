/**
 * Landing page content. Edit text, links and images here — the layout updates automatically.
 * For images: put a file in /public/images and set `src: "/images/your-file.jpg"`.
 * Without `src`, an abstract placeholder (motif + tone) is drawn instead.
 */
import type { MediaSpec } from "@/components/ui/Media";

export type LinkSpec = { label: string; href: string };

export const hero = {
  title: "Quantum Forward",
  /** Optional background video in /public (e.g. "/video/hero.mp4"). Leave undefined for the animated placeholder. */
  video: undefined as string | undefined,
  poster: undefined as string | undefined,
  feature: {
    title: "Announcing our 2027 Research Grants",
    body: "We are funding early-career researchers working on quantum computing, sensing and communication. Applications are open until March 31.",
    link: { label: "Learn more", href: "/programs#grants" },
  },
};

export const mission = {
  eyebrow: "Our mission",
  title: "To make quantum research open, connected and impactful",
  body: "We bring together universities, industry and the public to accelerate discoveries in quantum technologies. Through grants, education and open collaboration, we help ideas move from the lab to real-world impact.",
  media: { alt: "Researchers working together in a quantum lab", motif: "waves", tone: "teal" } satisfies MediaSpec,
};

export const platform = {
  title: "What we do",
  lead: "From first principles to field trials, one community built to grow.",
  body: "We connect researchers, students and partners across the quantum ecosystem — funding promising work, sharing knowledge openly and building bridges between academia and industry.",
  cta: { label: "Discover our work", href: "/research" },
  cards: [
    {
      title: "Research support",
      body: "Grants, fellowships and shared infrastructure for teams pushing the boundaries of quantum science.",
      links: [{ label: "Explore research areas", href: "/research" }],
    },
    {
      title: "A collaborative approach",
      body: "We work across qubit modalities and disciplines through open partnerships.",
      links: [
        { label: "Our partners", href: "/about#partners" },
        { label: "Open datasets", href: "/research#data" },
      ],
    },
  ] satisfies { title: string; body: string; links: LinkSpec[] }[],
};

export const whatsNew = {
  title: "What's new",
  featured: {
    title: "Our new community lab opens its doors",
    body: "Together with partner universities, we have opened a shared space where students and researchers can get hands-on experience with quantum hardware.",
    link: { label: "Learn more", href: "/news/community-lab-opens" },
    media: { alt: "Exterior of the community quantum lab", motif: "chip", tone: "blue" } satisfies MediaSpec,
  },
  tiles: {
    media: { alt: "Array of qubits arranged in a grid", motif: "lattice", tone: "blue" } satisfies MediaSpec,
    strong: {
      title: "Why error correction is the key to useful quantum computers",
      link: { label: "Read more", href: "/news/why-error-correction-matters" },
    },
    soft: {
      title: "Fellowship cohort announced",
      body: "Meet the twelve students joining this year's quantum fellowship program from eight countries.",
      link: { label: "Meet the fellows", href: "/news/fellowship-cohort-2026" },
    },
  },
};

export const series = {
  eyebrow: "Featured series",
  title: "Quantum Foundations: a public lecture series",
  intro:
    "A series of talks by leading researchers presenting a clear, high-level view of where quantum technology is heading and what it will take to get there.",
  cta: { label: "View the series", href: "/events#series" },
  items: [
    {
      title: "Part 1: What makes quantum different",
      body: "Superposition, entanglement and interference — the three ideas behind every quantum technology.",
      link: { label: "Watch now", href: "/events#series" },
      media: { alt: "Diagram of entangled particles", motif: "orbit", tone: "slate" } satisfies MediaSpec,
    },
    {
      title: "Part 2: Building a quantum computer",
      body: "From physical qubits to logical ones: a tour of the hardware and control stack.",
      link: { label: "Watch now", href: "/events#series" },
      media: { alt: "Illustration of quantum hardware", motif: "chip", tone: "violet" } satisfies MediaSpec,
    },
    {
      title: "Part 3: Quantum beyond computing",
      body: "How quantum sensors and secure communication are already changing science and industry.",
      link: { label: "Watch now", href: "/events#series" },
      media: { alt: "Bloch sphere representing a qubit state", motif: "sphere", tone: "slate" } satisfies MediaSpec,
    },
  ],
};

export const spotlight = {
  title: "Quantum Summit 2027: three days, one community",
  body: "Our annual summit brings together hundreds of researchers, students and industry partners for talks, workshops and a hands-on hackathon.",
  cta: { label: "Explore the summit", href: "/events" },
  media: { alt: "Audience at the annual quantum summit", motif: "grid", tone: "amber" } satisfies MediaSpec,
};

export const nextSteps = {
  title: "Take your next step in quantum",
  intro: "Choose your path to build your knowledge, support research, or put quantum ideas into action.",
  items: [
    {
      title: "Start with the fundamentals",
      body: "Articles and videos that break down core concepts — from qubits and superposition to how quantum computers solve problems beyond classical machines.",
      link: { label: "Start learning", href: "/programs#education" },
      media: { alt: "Abstract sphere illustrating quantum geometry", motif: "sphere", tone: "blue" } satisfies MediaSpec,
    },
    {
      title: "Become a member",
      body: "Join a growing network of researchers, students and supporters, and get early access to events and programs.",
      link: { label: "Get involved", href: "/contact" },
      media: { alt: "Members of the community in conversation", motif: "waves", tone: "violet" } satisfies MediaSpec,
    },
    {
      title: "Apply for a grant",
      body: "Put your ideas to the test with funding and mentorship from our research grants program.",
      link: { label: "Learn more", href: "/programs#grants" },
      media: { alt: "Quantum hardware with cryogenic components", motif: "chip", tone: "amber" } satisfies MediaSpec,
    },
  ],
};
