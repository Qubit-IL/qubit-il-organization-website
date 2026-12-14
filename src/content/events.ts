/**
 * Events, newest first. Mirrors qubit-il.com/events and its event pages; the two Hebrew-only
 * events are translated. Each event gets a page at /events/<slug>.
 * Images live in /public/images/events (galleries in /public/images/events/gallery/<slug>).
 * Set `upcoming: true` on events that haven't happened yet: the site is static, so it doesn't compare dates.
 */

/** A block of the "About" text: a paragraph, a sub-heading, or a bulleted list. */
export type Block = string | { heading: string } | { list: string[] };

export type EventItem = {
  slug: string;
  title: string;
  /** One-line summary under the title. */
  subtitle?: string;
  /** ISO start date. Omit when the date is still to be announced. */
  date?: string;
  /** ISO end date for multi-day events. */
  end?: string;
  /** Local time, e.g. "17:00–19:30". */
  time?: string;
  place: string;
  /** Street address or city, shown under the place. */
  address?: string;
  kind?: string;
  /** Qubit-IL's part in the event: Organizer, Co-host, Partner, Speaker… */
  role?: string;
  image: { src: string; width: number; height: number };
  /** Short summary, used on cards. */
  body?: string;
  about?: Block[];
  /** Registration link while registration is open. */
  register?: string;
  /** Replaces the registration card's default line ("Save your seat…"), e.g. when registration needs approval. */
  registerNote?: string;
  /** A code visitors enter on an outside registration form so the organizer knows they came through Qubit-IL. */
  registrationCode?: string;
  /** Who runs the event, when it isn't Qubit-IL. */
  organizer?: string;
  /** Closed, invitation-only event. */
  invite?: boolean;
  links?: { label: string; href: string }[];
  gallery?: string[];
  upcoming?: boolean;
  /** The event's id on the previous qubit-il.com, so old links redirect here. */
  legacyId?: string;
};

const img = (file: string, width: number, height: number) => ({ src: `/images/events/${file}.jpg`, width, height });
const gallery = (slug: string, count: number) =>
  Array.from({ length: count }, (_, i) => `/images/events/gallery/${slug}/${String(i + 1).padStart(2, "0")}.jpg`);

export const events: EventItem[] = [
  {
    slug: "quantumnow-2027",
    title: "QuantumNOW 2027",
    subtitle: "In collaboration with Qubit-IL, alongside Cybertech Global Tel Aviv 2027",
    date: "2027-01-25",
    time: "09:00–18:00",
    place: "Expo Tel Aviv, Pavilion 2",
    kind: "Conference",
    role: "Partner",
    image: img("2027-01-25-quantumnow", 1600, 900),
    body: "A one-day international quantum conference at Expo Tel Aviv, in collaboration with Qubit-IL and alongside Cybertech Global Tel Aviv 2027.",
    about: [
      "QuantumNOW 2027 is an international conference on quantum technologies, organized by Cybertech Global and held in collaboration with Qubit-IL. It takes place alongside Cybertech Global Tel Aviv 2027.",
      "For one day, researchers, technology leaders, policymakers, investors, startups and enterprise decision-makers meet in Tel Aviv to look at the latest advances in quantum and at how they are being used.",
      { heading: "Who it is for" },
      {
        list: [
          "Global technology companies: talk directly with the governments, investors, startups and enterprise leaders who are looking at quantum adoption.",
          "Investors and venture capital: see emerging quantum companies up close and hear where the market is heading.",
          "Quantum startups: meet investors, enterprise customers and research institutions, and show them what you are building.",
          "Governments and regulators: discuss policy, regulation and national quantum strategies with industry leaders and researchers.",
          "Enterprise industries: learn the emerging use cases and get to know the technology providers behind them.",
        ],
      },
      { heading: "On the programme" },
      {
        list: [
          "Real-world quantum applications",
          "Enterprise adoption",
          "Quantum computing and AI",
          "Quantum-safe cybersecurity",
          "Quantum infrastructure",
          "Geopolitics",
          "Government policy and regulation",
          "Investment trends",
          "Startup innovation",
          "National quantum ecosystems",
        ],
      },
    ],
    // The form the conference issued for Qubit-IL: keep the URL exactly as it is.
    register: "https://reg.eventact.com/form?Event=ipJgAAA&c=imgE&Form=iSqEAAA&=&Account=iAA&hc=&login=419974375168",
    registerNote: "Registration is on the conference's form and is subject to approval.",
    // Registration needs approval, and this code is how the conference knows a registrant came through Qubit-IL.
    registrationCode: "PaQUN27Qub1",
    organizer: "Cybertech Global",
    links: [{ label: "Conference website", href: "https://www.quantumnowcon.com/" }],
    upcoming: true,
    legacyId: "4a2c95ce-c8d4-4de7-a4fb-f3a7679cbfff",
  },
  {
    slug: "golden-qubit-2026",
    title: "Golden Qubit 2026: Annual Gala & Qubit Awards",
    subtitle: "Save the date",
    date: "2026-12-14",
    place: "Venue to be announced",
    kind: "Gala",
    role: "Organizer",
    image: img("2026-12-14-golden-qubit", 1600, 900),
    about: [
      "Qubit-IL's annual gala: the Qubit Awards and an evening of networking for Israel's quantum community. Venue and registration to be announced.",
    ],
    upcoming: true,
    legacyId: "f416d8c6-3afb-5d7c-8656-82cefed909e5",
  },
  {
    slug: "hands-on-quantum-coding-online",
    title: "Hands-on Quantum Coding: Online",
    place: "Online",
    kind: "Workshop",
    role: "Organizer",
    image: img("tbd-hands-on-coding-online", 1600, 867),
    about: ["An online edition of our hands-on quantum coding session. The date will be announced in our weekly newsletter."],
    upcoming: true,
    legacyId: "73fc5412-1ac1-47e5-bebc-13baeed8cee1",
  },
  {
    slug: "deeptech-week-2026",
    title: "DeepTech Week: Quantum, from Promise to Practice",
    subtitle: "Qubit-IL, Deloitte Catalyst and Konnect",
    date: "2026-11-16",
    time: "17:00–19:30",
    place: "Tel Aviv",
    kind: "Panel",
    role: "Co-host",
    image: img("2026-11-16-deeptech-week", 1600, 900),
    body: "Researchers, founders and investors on what is working in quantum today. Co-hosted by Qubit-IL, Deloitte Catalyst and Konnect.",
    about: [
      "Researchers, founders and investors on what is working in quantum today. Co-hosted by Qubit-IL, Deloitte Catalyst and Konnect.",
    ],
    links: [{ label: "Event page on Luma", href: "https://luma.com/r2bs7ojx" }],
    legacyId: "22a16996-a31c-5990-82a5-b929203d2f71",
  },
  {
    slug: "cyber-week-2026",
    title: "Cyber Week panel: Digital Identity in the Post-Quantum Era",
    subtitle: "Moderated by Tami Mazel Shachar, CEO of Qubit-IL",
    date: "2026-11-11",
    place: "Tel Aviv University",
    kind: "Panel",
    role: "Moderator",
    image: img("2026-11-11-cyber-week-panel", 1600, 900),
    body: "Qubit-IL CEO Tami Mazel Shachar moderated a panel on digital identity after quantum.",
    about: [
      "At Cyber Week, Tel Aviv University: Tami Mazel Shachar moderates the panel “Digital Identity in the Post-Quantum Era”.",
    ],
    legacyId: "604edea3-3ef3-567f-9f74-8c5c173e50f4",
  },
  {
    slug: "quantum-fellows-zurich",
    title: "Israel Quantum Fellows #4: Follow the Qubits",
    subtitle: "Israeli CEOs and C-level executives in Zurich",
    date: "2026-11-02",
    end: "2026-11-04",
    place: "Zurich, Switzerland",
    kind: "Delegation",
    role: "Organizer",
    image: img("2026-11-02-fellows-zurich", 1600, 900),
    body: "Israeli CEOs and C-level executives visited IBM Research Zurich and the ETH Zurich Quantum Center.",
    about: [
      "Israeli CEOs and C-level executives visit IBM Research Zurich and the ETH Zurich Quantum Center.",
      "By invitation. Sponsor: Malam Team.",
    ],
    invite: true,
    links: [
      { label: "Read the story", href: "/news/quantum-fellows-zurich" },
      { label: "Full programme on Luma", href: "https://luma.com/rrwt09a6" },
    ],
    legacyId: "f8509811-9854-5757-98a6-7cfd927f761f",
  },
  {
    slug: "herizon-quantum-day",
    title: "HERizon Quantum Day",
    subtitle: "Women in Tech Israel, in partnership with Qubit-IL",
    date: "2026-11-01",
    place: "Quantum Machines",
    kind: "Community day",
    role: "Partner",
    image: img("2026-11-01-herizon-quantum-day", 1600, 900),
    body: "Women in Tech Israel, in partnership with Qubit-IL, brought Israel's quantum ecosystem together for a day at Quantum Machines.",
    about: [
      "HERizon Quantum Day by Women in Tech Israel, in partnership with Qubit-IL, brings Israel's quantum ecosystem together under one roof for a day at Quantum Machines.",
    ],
    legacyId: "b6cc8943-8055-5155-9230-efe37ce94378",
  },
  {
    slug: "delegation-germany-austria",
    title: "Quantum Delegation to South Germany & Austria",
    subtitle: "Frankfurt, Stuttgart/Ulm, Munich and Innsbruck",
    date: "2026-11-01",
    end: "2026-11-05",
    place: "Frankfurt, Stuttgart/Ulm, Munich, Innsbruck",
    kind: "Delegation",
    role: "Partner",
    image: img("2026-11-01-delegation-germany-austria", 1600, 900),
    about: [
      "A quantum delegation of about 9 companies to South Germany and Austria, in partnership with the Israeli Consulate in Munich and TradeIL. Qubit-IL presents Israel's quantum ecosystem.",
    ],
    legacyId: "e291769f-6d63-52da-8a5f-0e9c69ee70a9",
  },
  {
    slug: "tech1-2026",
    title: "TECH1 2026",
    subtitle: "Qubit-IL is a community partner",
    date: "2026-10-28",
    end: "2026-10-29",
    place: "Expo Tel Aviv · Suzanne Dellal Centre",
    kind: "Conference",
    role: "Community partner",
    image: img("2026-10-28-tech1", 1600, 900),
    about: [
      "Qubit-IL is a community partner of TECH1 2026.",
      {
        list: [
          "28 Oct: the main conference at Expo Tel Aviv",
          "29 Oct: founders networking at the David Kempinski, and the TECH1 awards evening at the Suzanne Dellal Centre",
        ],
      },
    ],
    legacyId: "cd2c9e96-bba3-5b5c-b540-ee6ccbaa5c17",
  },
  {
    slug: "techritory-2026",
    title: "Techritory Forum",
    subtitle: "Qubit-IL CEO Tami Mazel Shachar speaks in Riga",
    date: "2026-10-21",
    end: "2026-10-22",
    place: "Riga, Latvia",
    kind: "Conference",
    role: "Speaker",
    image: img("2026-10-21-techritory-riga", 1600, 900),
    about: [
      "Tami Mazel Shachar, CEO of Qubit-IL, speaks on the quantum threat to encryption and joins the digital-security panel at the Techritory Forum in Riga.",
    ],
    legacyId: "7f954743-098e-5291-87b2-06449b9c6a3b",
  },
  {
    slug: "quantum-drug-discovery",
    title: "Quantum computing for drug discovery & development",
    date: "2026-10-11",
    time: "17:00–19:30",
    place: "Startup Nation Central",
    address: "Lilienblum St 28, Tel Aviv-Yafo",
    kind: "Meetup",
    image: img("2026-10-11-drug-discovery", 1200, 1200),
    about: [
      { heading: "Agenda" },
      {
        list: [
          "Startup spotlights: Qubicalz and Quantum X Labs",
          "Quantum Computing 101: QuantyMize",
          "Drug Discovery 101: DenovAI",
          "Panel: Quantum in Pharma R&D, with Ram Waisbourd (AION Labs), Tal David (Quantum Art), Karin Noy (Pfizer) and Ben Rabinowitz (Amiti)",
        ],
      },
    ],
    legacyId: "87e3f9fb-2460-46e8-b9b8-2d94a13e5b4a",
  },
  {
    slug: "physicists-network-meetup",
    title: "First meetup of the Society of Physicists in Israel Network",
    date: "2026-08-17",
    time: "18:30–21:00",
    place: "Classiq offices, Tel Aviv",
    address: "Daniel Frisch St 3, 11th floor, Tel Aviv",
    kind: "Meetup",
    image: img("2026-08-17-physicists-meetup", 1600, 1600),
    about: [
      "After connecting online and seeing how much potential there is in bringing physicists from every field together, it was time to meet in person: an evening of networking and short, sharp talks by physicists doing remarkable work in industry and academia.",
      { heading: "Talks" },
      {
        list: [
          "Ori Salomon (experimental physicist and community founder): how the industry is structured for physicists",
          "Ori Saporta-Katz (plasma physicist, nT-Tao): energy and nuclear fusion 101",
          "Yuval Taff (entrepreneur, electro-optics physicist): where physicists fit in biotech startups",
          "Boaz Raz (experimental quantum physicist): Israel steps up in quantum",
        ],
      },
      "Free entry with advance registration; places were limited.",
    ],
    legacyId: "77617216-f1b5-4312-ac3d-8b174b8f00e1",
  },
  {
    slug: "quantum-sensing-aging-meetup",
    title: "Meetup: quantum sensing for aging research",
    date: "2026-06-24",
    time: "18:30–21:30",
    place: "Check Point Software Technologies",
    address: "Shlomo Kaplan St 5, Tel Aviv-Jaffa",
    kind: "Meetup",
    role: "Co-host",
    image: img("2026-06-24-sensing-aging-meetup", 1600, 1600),
    about: [
      "A collaboration between Qubit-IL and the Vetek association: an evening exploring the future of diamond-based quantum biosensors, the measurements they enable, and their potential for longevity research.",
      { heading: "Talks" },
      {
        list: [
          "Dr. Linda Rubinstein, Sheba Medical Center: the biological mechanisms of aging, seen as a complex system",
          "Prof. Nir Bar-Gill, Hebrew University: quantum sensing with diamond and its potential for breakthrough dynamic biological measurements",
        ],
      },
    ],
    legacyId: "04b2a24e-90b1-423c-b86a-705bff7ab410",
  },
  {
    slug: "hands-on-quantum-coding-2026",
    title: "Hands-on Quantum Coding",
    subtitle: "Learn how to start coding in a quantum environment",
    date: "2026-05-28",
    time: "18:00–20:00",
    place: "Bar-Ilan University",
    address: "Ramat Gan",
    kind: "Workshop",
    role: "Organizer",
    image: img("2026-05-28-hands-on-coding", 1594, 1586),
    about: [
      "The third meetup of the Qubit for Developers series, getting hands-on with the basics of quantum programming: superposition, qubit entanglement, and the quantum version of a “hello world”, kept practical, clear and code-focused.",
      "We also walked through the full development flow in PennyLane, from setting up a device and writing a QNode to running it and making sense of the results.",
    ],
    gallery: gallery("hands-on-coding-2026", 2),
    legacyId: "7834edd8-34da-48e1-8148-3247bc62f934",
  },
  {
    slug: "quantum-fellows-may-2026",
    title: "Israel Quantum Fellows",
    subtitle: "Industry leaders · closed event",
    date: "2026-05-26",
    time: "08:15–12:30",
    place: "Tel Aviv",
    kind: "Quantum Fellows",
    role: "Organizer",
    image: img("2026-05-26-quantum-fellows", 1600, 1334),
    about: [
      "The second gathering of Israel's Quantum Fellows: an exclusive event for senior leaders and decision-makers across the private and public sectors.",
      "This year's focus: moving from awareness to readiness. Quantum computing is already here; the real question is no longer if, but how.",
      "By personal invitation only. Hosted by Qubit-IL in collaboration with Alep.",
    ],
    invite: true,
    links: [{ label: "About Quantum Fellows", href: "/programs#fellows" }],
    gallery: gallery("fellows-may-2026", 64),
    legacyId: "fc47b8e3-c783-40bf-8b24-64d912a13952",
  },
  {
    slug: "era-of-quantum-innovations",
    title: "The Era of Quantum Innovations",
    subtitle: "A SPARKS Innovation Festival event by Qubit-IL",
    date: "2026-01-27",
    time: "10:00–13:00",
    place: "Expo TLV, Hall L",
    address: "Expo Tel Aviv",
    kind: "Showcase",
    role: "Organizer",
    image: img("2026-01-27-era-of-quantum-innovations", 1600, 1600),
    about: [
      "A half-day showcase of Israeli quantum startups, academic breakthroughs, and talent recruitment at the SPARKS Innovation Festival at Expo TLV.",
    ],
    legacyId: "4d60cd24-1b82-41b1-9be3-c439cd534b67",
  },
  {
    slug: "john-martinis",
    title: "An Evening with Prof. John Martinis",
    subtitle: "Nobel Prize laureate in quantum computing meets Israel's quantum community",
    date: "2025-12-01",
    time: "18:00–21:00",
    place: "Classiq Offices & Dubnov Gallery",
    address: "Tel Aviv",
    kind: "Gala",
    image: img("2025-12-01-john-martinis", 1080, 1080),
    body: "Nobel Prize laureate Prof. John Martinis met Israel's quantum community: a CEO forum, a community Q&A and a cocktail gala.",
    about: [
      "A prestigious evening featuring Nobel Prize laureate Prof. John Martinis, including a CEO forum, a community Q&A session, and a cocktail gala celebrating Israel's quantum ecosystem.",
    ],
    links: [{ label: "Talks on YouTube", href: "https://www.youtube.com/@QubitIL" }],
    legacyId: "01dafdeb-8a68-45a0-892a-0b9a25ea42c2",
  },
  {
    slug: "qubit-for-developers-launch",
    title: "Qubit for Developers: Launch Event",
    subtitle: "From classical to quantum: a developer's journey",
    date: "2025-11-15",
    time: "19:00–20:45",
    place: "Online (Zoom)",
    kind: "Launch",
    role: "Organizer",
    image: img("2025-11-15-qubit-for-developers", 1600, 896),
    about: [
      "An online launch event for the Qubit for Developers community, introducing classical developers to the world of quantum programming.",
    ],
    legacyId: "98d620ca-0681-492e-835d-1a67c26b8e93",
  },
  {
    slug: "deep-tech-week-2025",
    title: "Quantum in Deep Tech Week 2025",
    subtitle: "Exploring the quantum revolution in Israel's deep tech ecosystem",
    date: "2025-11-05",
    time: "09:00–12:00",
    place: "Cohen Pearl Law Firm",
    address: "Tel Aviv",
    kind: "Conference",
    image: img("2025-11-05-deep-tech-week", 1456, 816),
    body: "A half-day conference with panels on quantum startups, IP trends, venture capital, and corporate adoption of quantum technology.",
    about: [
      "A half-day conference during Deep Tech Week featuring panels on quantum startups, IP trends, venture capital, and corporate adoption of quantum technology.",
    ],
    legacyId: "0890ba89-eee4-4890-80a3-0a4bab75bf5a",
  },
  {
    slug: "quantum-for-energy",
    title: "Quantum for Energy",
    subtitle: "Quantum technology applications in the energy sector",
    date: "2025-09-15",
    place: "Israel",
    image: img("2025-09-15-quantum-for-energy", 1600, 896),
    about: [
      "An event exploring the intersection of quantum computing and energy, featuring presentations on how quantum technology can transform the energy industry.",
    ],
    legacyId: "4eb33662-961b-4b66-961f-c447b6f65e71",
  },
  {
    slug: "quantum-fellows-2025",
    title: "Israel Quantum Fellows 2025",
    subtitle: "Launching the Israel Quantum Fellows program",
    date: "2025-06-09",
    time: "09:00–13:00",
    place: "Israel",
    kind: "Quantum Fellows",
    role: "Organizer",
    image: img("2025-06-09-quantum-fellows-2025", 1600, 739),
    about: [
      "The inaugural Israel Quantum Fellows conference, bringing together Israel's top quantum researchers, industry leaders, and emerging talent to celebrate and connect the quantum computing community.",
    ],
    links: [{ label: "About Quantum Fellows", href: "/programs#fellows" }],
    legacyId: "e5e98cfb-af07-4e29-9553-f8c058e940dd",
  },
  {
    slug: "quantum-era-summit",
    title: "Quantum Era Summit",
    subtitle: "Charting the future of quantum technology in Israel",
    date: "2025-01-01",
    place: "Tel Aviv",
    kind: "Summit",
    image: img("2025-01-01-quantum-era-summit", 1600, 1600),
    about: [
      "A high-level summit bringing together industry leaders, investors, and policymakers to discuss the current state and future of quantum technology in Israel and globally.",
    ],
    legacyId: "7d9bb962-37c4-442e-b252-24358193b717",
  },
  {
    slug: "quantum-hackathon-2024",
    title: "Qubit-IL Quantum Computing Hackathon 2024",
    subtitle: "Israel's first quantum computing hackathon",
    date: "2024-12-29",
    time: "Full day",
    place: "Israel",
    kind: "Hackathon",
    role: "Organizer",
    image: img("2024-12-29-hackathon-2024", 1456, 816),
    about: [
      "A hands-on quantum computing hackathon bringing together developers, researchers, and students to solve real-world challenges using quantum algorithms and tools. Teams competed to develop quantum solutions using platforms like Classiq and Qiskit.",
    ],
    legacyId: "7fa1ba1b-e385-4056-bde3-148a15542bf5",
  },
];

export const upcomingEvents = events.filter((e) => e.upcoming);
export const pastEvents = events.filter((e) => !e.upcoming);

export function getEvent(slug: string): EventItem | undefined {
  return events.find((e) => e.slug === slug);
}

/** Up to `count` other events: upcoming ones first, then the closest in the list. */
export function relatedEvents(slug: string, count = 3): EventItem[] {
  const i = events.findIndex((e) => e.slug === slug);
  const others = events
    .map((e, j) => ({ e, distance: Math.abs(j - i) }))
    .filter(({ e }) => e.slug !== slug)
    .sort((a, b) => Number(!!b.e.upcoming) - Number(!!a.e.upcoming) || a.distance - b.distance);
  return others.slice(0, count).map(({ e }) => e);
}

/** Past events grouped by year, newest year first. */
export function pastByYear(): [year: string, items: EventItem[]][] {
  const groups = new Map<string, EventItem[]>();
  for (const e of pastEvents) {
    const y = e.date?.slice(0, 4) ?? "Undated";
    groups.set(y, [...(groups.get(y) ?? []), e]);
  }
  return [...groups.entries()];
}

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** Day and month for the date block ("14", "Dec"), or "TBD". */
export function dateParts(e: EventItem): { day: string; month: string } {
  if (!e.date) return { day: "TBD", month: "Date" };
  return { day: fmt(e.date, { day: "numeric" }), month: fmt(e.date, { month: "short" }) };
}

/** Full date label, e.g. "Nov 2–4, 2026" or "Date to be announced". */
export function dateLabel(e: EventItem): string {
  if (!e.date) return "Date to be announced";
  if (!e.end) return fmt(e.date, { month: "short", day: "numeric", year: "numeric" });
  const sameMonth = e.date.slice(0, 7) === e.end.slice(0, 7);
  const start = fmt(e.date, { month: "short", day: "numeric" });
  const end = fmt(e.end, sameMonth ? { day: "numeric" } : { month: "short", day: "numeric" });
  return `${start}–${end}, ${e.end.slice(0, 4)}`;
}

/** Long date for the event page, e.g. "Monday, December 14, 2026" or "Sunday, November 2 – Wednesday, November 4, 2026". */
export const isOnline = (e: EventItem) => /^online/i.test(e.place);

/** Google Maps link for events with a street address. */
export function directionsUrl(e: EventItem): string | null {
  if (!e.address || isOnline(e)) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.place}, ${e.address}`)}`;
}

export function longDate(e: EventItem): string {
  if (!e.date) return "Date to be announced";
  const opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric" };
  if (!e.end) return `${fmt(e.date, opts)}, ${e.date.slice(0, 4)}`;
  return `${fmt(e.date, opts)} – ${fmt(e.end, opts)}, ${e.end.slice(0, 4)}`;
}
