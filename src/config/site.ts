/**
 * Site-wide settings: organization identity, navigation, footer.
 */

export type NavLink = { label: string; href: string; external?: boolean };
/** A dropdown. With `href`, the label itself links to that page and the caret opens the menu. */
export type NavGroup = { label: string; href?: string; columns: { title: string; links: NavLink[] }[] };
export type NavItem = NavLink | NavGroup;

export const site = {
  name: "Qubit-IL",
  shortName: "Qubit",
  tagline: "Israel's Quantum Tech Association",
  description:
    "Israel's quantum association, connecting companies, researchers, investors and government through events, programs and a thriving community.",
  url: "https://qubit-il.com",
  contactEmail: "contact@qubit-il.com",
  /** Sender of every email the site sends. A subdomain verified in Resend, so the site's mail reputation
   * stays apart from qubit-il.com's own mail (Google Workspace). */
  mailFromAddress: "noreply@mail.qubit-il.com",
  newsletterUrl: "https://qubitil.substack.com/subscribe",
  copyrightYear: 2026,
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/qubit-il" },
    { label: "Facebook", href: "https://www.facebook.com/groups/393170438101896" },
    { label: "YouTube", href: "https://www.youtube.com/@QubitIL" },
  ] satisfies NavLink[],
};

export const mainNav: NavItem[] = [
  {
    label: "About",
    href: "/about",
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
    label: "Ecosystem",
    href: "/ecosystem",
    columns: [
      {
        title: "Focus areas",
        links: [
          { label: "Quantum computing", href: "/ecosystem#computing" },
          { label: "Quantum sensing", href: "/ecosystem#sensing" },
          { label: "Quantum communication", href: "/ecosystem#communication" },
        ],
      },
      {
        title: "Who's building it",
        links: [
          { label: "Ecosystem companies", href: "/ecosystem#companies" },
          { label: "Academic institutions", href: "/ecosystem#academia" },
          { label: "Jobs", href: "/jobs" },
        ],
      },
    ],
  },
  {
    label: "Programs",
    href: "/programs",
    columns: [
      {
        title: "Get involved",
        links: [
          { label: "All programs", href: "/programs" },
          { label: "Leap: Startups Launchpad", href: "/programs#launchpad" },
          { label: "Quantum Fellows", href: "/programs#fellows" },
          { label: "Workshops & school lectures", href: "/programs#education" },
        ],
      },
    ],
  },
  {
    label: "Learn",
    columns: [
      {
        title: "Stay informed",
        links: [
          { label: "News", href: "/news" },
          { label: "Weekly quantum newsletter", href: site.newsletterUrl, external: true },
          { label: "Talks on YouTube", href: "https://www.youtube.com/@QubitIL", external: true },
        ],
      },
    ],
  },
  { label: "News", href: "/news" },
  { label: "Events", href: "/events" },
];

export const headerCta: NavLink = { label: "Get involved", href: "/contact" };

/**
 * The bar above the header on every page. Set to null to hide it.
 * The site is static and doesn't compare dates: remove it by hand once the event is over.
 */
export const announcement: {
  label: string;
  text: string;
  /** What phones show instead of label + text, so the bar stays one line. */
  short: string;
  link: NavLink;
} | null = {
  label: "January 25, 2027",
  text: "QuantumNOW 2027 at Expo Tel Aviv, in collaboration with Qubit-IL",
  short: "QuantumNOW 2027, January 25",
  link: { label: "Event details", href: "/events/quantumnow-2027" },
};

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
    title: "Ecosystem",
    links: [
      { label: "Companies", href: "/ecosystem#companies" },
      { label: "Academic institutions", href: "/ecosystem#academia" },
      { label: "Jobs", href: "/jobs" },
      { label: "News", href: "/news" },
    ],
  },
  {
    title: "Programs",
    links: [
      { label: "Leap launchpad", href: "/programs#launchpad" },
      { label: "Quantum Fellows", href: "/programs#fellows" },
      { label: "Events", href: "/events" },
    ],
  },
  {
    title: "Connect",
    links: [
      ...site.social.map((s) => ({ ...s, external: true })),
      { label: "Newsletter", href: site.newsletterUrl, external: true },
    ],
  },
];

export const legalLinks: NavLink[] = [
  { label: "Privacy", href: "/privacy" },
  { label: "Contact", href: "/contact" },
];
