/**
 * Site-wide settings: organization identity, navigation, footer.
 * Everything here is placeholder content — replace with your organization's details.
 */

export type NavLink = { label: string; href: string; external?: boolean };
export type NavGroup = { label: string; columns: { title: string; links: NavLink[] }[] };
export type NavItem = NavLink | NavGroup;

export const site = {
  name: "Quantum Forward",
  shortName: "QF",
  tagline: "Advancing quantum research for the public good",
  description:
    "A non-profit organization promoting research, education and collaboration in quantum technologies.",
  url: "https://example.org",
  contactEmail: "hello@example.org",
  copyrightYear: 2026,
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com" },
    { label: "YouTube", href: "https://www.youtube.com" },
    { label: "GitHub", href: "https://github.com" },
  ] satisfies NavLink[],
};

export const mainNav: NavItem[] = [
  {
    label: "About",
    columns: [
      {
        title: "Who we are",
        links: [
          { label: "Our mission", href: "/about#mission" },
          { label: "Team & board", href: "/about#team" },
          { label: "Partners", href: "/about#partners" },
        ],
      },
    ],
  },
  {
    label: "Research",
    columns: [
      {
        title: "Focus areas",
        links: [
          { label: "Quantum computing", href: "/research#computing" },
          { label: "Quantum sensing", href: "/research#sensing" },
          { label: "Quantum communication", href: "/research#communication" },
        ],
      },
      {
        title: "Output",
        links: [
          { label: "Publications", href: "/research#publications" },
          { label: "Open datasets", href: "/research#data" },
        ],
      },
    ],
  },
  {
    label: "Programs",
    columns: [
      {
        title: "Get involved",
        links: [
          { label: "All programs", href: "/programs" },
          { label: "Research grants", href: "/programs#grants" },
          { label: "Student fellowships", href: "/programs#fellowships" },
          { label: "Events", href: "/events" },
        ],
      },
    ],
  },
  {
    label: "Resources",
    columns: [
      {
        title: "Learn",
        links: [
          { label: "Quantum fundamentals", href: "/programs#education" },
          { label: "Lecture series", href: "/events#series" },
          { label: "News & insights", href: "/news" },
        ],
      },
    ],
  },
  { label: "News", href: "/news" },
  { label: "Events", href: "/events" },
];

export const headerCta: NavLink = { label: "Get involved", href: "/contact" };

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: site.name,
    links: [
      { label: "About us", href: "/about" },
      { label: "Team & board", href: "/about#team" },
      { label: "Partners", href: "/about#partners" },
    ],
  },
  {
    title: "Research",
    links: [
      { label: "Focus areas", href: "/research" },
      { label: "Publications", href: "/research#publications" },
      { label: "News", href: "/news" },
    ],
  },
  {
    title: "Programs",
    links: [
      { label: "Grants", href: "/programs#grants" },
      { label: "Fellowships", href: "/programs#fellowships" },
      { label: "Events", href: "/events" },
    ],
  },
  {
    title: "Connect",
    links: site.social.map((s) => ({ ...s, external: true })),
  },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Contact", href: "/contact" },
];
