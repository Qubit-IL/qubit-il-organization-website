/**
 * Landing page content. Edit text, links and images here — the layout updates automatically.
 * For images: put a file in /public/images and set `src: "/images/your-file.jpg"`.
 * Without `src`, an abstract placeholder (motif + tone) is drawn instead.
 */
import type { MediaSpec } from "@/components/ui/Media";
import { site } from "@/config/site";

export type LinkSpec = { label: string; href: string };

export const hero = {
  title: "Israel's Quantum Leap Starts Here",
  /** "field" = interactive generative net (FieldBackdrop); "video" = the clip below. */
  background: "field" as "field" | "video",
  /** Background video in /public. Leave undefined for the animated placeholder. */
  video: "/video/hero.mp4" as string | undefined,
  poster: "/video/hero-poster.jpg" as string | undefined,
  feature: {
    title: "Leap Cycle 2 is open. Apply by 30.11.2026.",
    body: "Leap is the quantum startup launchpad of Qubit-IL and Harel GUTS: mentorship, exposure and strategic connections for early-stage Israeli quantum ventures. It is free and takes no equity.",
    link: { label: "See the program", href: "/programs#launchpad" },
  },
};

/** Headline numbers shown in the community section. */
export const stats: [value: string, label: string][] = [
  ["25+", "Ecosystem companies"],
  ["7", "Academic institutes"],
  ["50+", "Events hosted"],
  ["5,000+", "Community members"],
];

export const mission = {
  eyebrow: "About Qubit-IL",
  title: "Building Israel's quantum future, together",
  body: "Qubit-IL is the central hub for Israel's quantum computing ecosystem, bridging the gap between academia, industry, and government to accelerate quantum innovation. We connect researchers, entrepreneurs, students, and enthusiasts through events, education, and a thriving community.",
  media: {
    src: "/images/photos/tel-aviv-quantum.jpg",
    alt: "Tel Aviv skyline at night with a quantum circuit diagram glowing above it",
  } satisfies MediaSpec,
};

export const platform = {
  title: "The power of the community",
  body: "Our members and partners share the conviction that quantum technology is a national opportunity. Together they invest in the ecosystem, supporting programs, opening doors and connecting the dots between research, industry and government.",
  cta: { label: "Explore the ecosystem", href: "/ecosystem" },
  cards: [
    {
      title: "Members & partners",
      body: "Companies and organizations investing in Israel's quantum ecosystem: co-building programs, opening doors and supporting the community.",
      links: [
        { label: "Ecosystem companies", href: "/ecosystem#companies" },
        { label: "Become a member or partner", href: "/contact" },
      ],
    },
    {
      title: "Academia, industry & government",
      body: "We bring together researchers, founders, investors, corporates and policymakers across sensing, communication and compute.",
      links: [
        { label: "Academic institutions", href: "/ecosystem#academia" },
        { label: "Our partners", href: "/about#partners" },
      ],
    },
  ] satisfies { title: string; body: string; links: LinkSpec[] }[],
};

export const whatsNew = {
  title: "What's new",
  featured: {
    title: "Quantum Fellows go to Zurich: Follow the Qubits",
    body: "Israeli CEOs and C-level executives spent three days at IBM Research Zurich and the ETH Zurich Quantum Center, looking at how quantum moves from physics to organizational reality.",
    link: { label: "Read more", href: "/news/quantum-fellows-zurich" },
    media: {
      src: "/images/photos/zurich-chandelier.jpg",
      alt: "Close-up of a gold dilution refrigerator inside a quantum computing lab",
    } satisfies MediaSpec,
  },
  tiles: {
    media: {
      src: "/images/launchpad/launch-event.jpg",
      alt: "The Leap first-cohort slide on screen at the launch event, showing the five startups",
    } satisfies MediaSpec,
    strong: {
      title: "Five startups. One cohort. Leap's first cycle.",
      link: { label: "Read more", href: "/news/leap-first-cycle" },
    },
    soft: {
      title: "Weekly Quantum News",
      body: "Our curated newsletter covering the latest in quantum technology, research and innovation.",
      link: { label: "Subscribe", href: site.newsletterUrl },
    },
  },
};

export const series = {
  eyebrow: "Programs",
  title: "Programs for every part of the ecosystem",
  intro:
    "From early-stage founders to C-level executives and high-school students, our programs help people take part in leading Israel into the quantum era.",
  cta: { label: "All programs", href: "/programs" },
  items: [
    {
      title: "Leap: Startups Launchpad",
      body: "Eight working sessions over about four months, with mentors from academia and industry, for early-stage quantum ventures.",
      link: { label: "Learn more", href: "/programs#launchpad" },
      media: {
        src: "/images/launchpad/cohort-session.jpg",
        alt: "Founders and mentors around the table during a Leap storytelling session",
      } satisfies MediaSpec,
    },
    {
      title: "Quantum Fellows",
      body: "Israel's quantum forum for senior decision-makers: ten high-level meetings a year, for CEOs and C-level executives only.",
      link: { label: "Learn more", href: "/programs#fellows" },
      media: {
        src: "/images/photos/quantum-fellows.jpg",
        alt: "Israel Quantum Fellows program artwork",
        position: "center 10%",
      } satisfies MediaSpec,
    },
    {
      title: "Workshops & school lectures",
      body: "Quantum workshops for companies, and free Hebrew lectures for grades 7–12.",
      link: { label: "Learn more", href: "/programs#education" },
      media: {
        src: "/images/photos/education.jpg",
        alt: "Students in a classroom exploring a holographic quantum model",
        position: "center 30%",
      } satisfies MediaSpec,
    },
  ],
};

export const spotlight = {
  title: "Golden Qubit 2026: Annual Gala & Qubit Awards",
  body: "Qubit-IL's annual gala: the Qubit Awards and an evening of networking for Israel's quantum community.",
  cta: { label: "See all events", href: "/events" },
  details: [
    ["Date", "December 14, 2026"],
    ["Program", "Annual gala & Qubit Awards"],
    ["Venue", "To be announced"],
    ["Registration", "Opens soon"],
  ] as [string, string][],
  media: {
    src: "/images/events/2026-12-14-golden-qubit.jpg",
    alt: "Golden Qubit 2026 save-the-date banner, 14.12.2026",
  } satisfies MediaSpec,
};

export const nextSteps = {
  title: "Join the quantum revolution",
  intro: "Israel's quantum future is built by people like you. Come be part of it.",
  items: [
    {
      title: "Join the community",
      body: "Register as a member and be part of Israel's quantum movement, with early access to events, meetups and programs.",
      link: { label: "Get involved", href: "/contact" },
      media: {
        src: "/images/photos/collaboration.jpg",
        alt: "Hands reaching together around a glowing quantum cube",
      } satisfies MediaSpec,
    },
    {
      title: "Subscribe to the newsletter",
      body: "Quantum news and insights delivered to your inbox every week.",
      link: { label: "Subscribe", href: site.newsletterUrl },
      media: {
        src: "/images/photos/quantum-network.jpg",
        alt: "A glowing network of connected quantum nodes",
      } satisfies MediaSpec,
    },
    {
      title: "Become a member or partner",
      body: "Join as an organization and invest in Israel's quantum future: co-build programs and support the community.",
      link: { label: "Get in touch", href: "/contact" },
      media: {
        src: "/images/photos/quantum-computer.jpg",
        alt: "A gold quantum computer chandelier under soft lighting",
      } satisfies MediaSpec,
    },
  ],
};
