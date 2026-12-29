/**
 * Programs page content. Copy mirrors the program pages on qubit-il.com
 * (/launchpad, /fellows, /workshops, /education).
 */

export type Fact = [label: string, value: string];

/** One line per program in the circuit index at the top of the page. */
export type ProgramLine = {
  id: string;
  /** Who the program is for, shown as a ket: |founders⟩. */
  audience: string;
  name: string;
  /** Short facts, drawn as gates along the wire. */
  gates: string[];
  /** Optional live status, e.g. an open application window. */
  status?: string;
};

export const programLines: ProgramLine[] = [
  {
    id: "launchpad",
    audience: "founders",
    name: "Leap: Startups Launchpad",
    gates: ["Free", "No equity", "8 sessions", "~4 months"],
  },
  {
    id: "fellows",
    audience: "executives",
    name: "Quantum Fellows",
    gates: ["C-level only", "10 meetings a year", "By application"],
  },
  {
    id: "education",
    audience: "learners",
    name: "Workshops & school lectures",
    gates: ["Executive workshops", "Free school lectures", "Hebrew & English"],
  },
];

export const leap = {
  /** Shows "Apply to Leap" and the How to apply panel. When a cycle opens, also update "Applications" below. */
  applicationsOpen: false as boolean,
  title: "Leap: Startups Launchpad",
  intro:
    "The quantum startup launchpad of Qubit-IL and Harel GUTS, supporting early-stage quantum ventures with mentorship, exposure, and strategic connections. Leap is free and takes no equity.",
  facts: [
    ["Applications", "Cycle 2 closed"],
    ["Format", "8 working sessions"],
    ["Duration", "~4 months"],
    ["Cost", "Free, no equity"],
  ] as Fact[],
  photos: [
    { file: "launch-event", alt: "The Leap launch event at the Harel-GUTS Innovation Hub" },
    { file: "cohort-session", alt: "Founders and mentors around the table during a Leap storytelling session" },
    { file: "whiteboard-session", alt: "A founder working through the value case on a whiteboard in front of the cohort" },
    { file: "icp-session", alt: "A Leap session with the slide Build your ICP on screen" },
    { file: "category-session", alt: "A Leap session slide reading We are defining the category" },
  ],
  lookingFor: [
    "Develop quantum technologies from all domains (sensing, communication and compute), hardware and software",
    "Translate research into industrial applications",
    "Seek exposure, ecosystem support, and strategic connections",
    "Want to take part in leading Israel into the quantum era",
  ],
  receive: [
    "Consultancy on legal, IP and business aspects",
    "Exposure within the Israeli quantum ecosystem",
    "Connections to mentors from academia and industry",
    "Visibility across Qubit-IL platforms",
    "Introductions to investors and strategic partners",
    "A stage at flagship community events",
  ],
  cohort: [
    { name: "Qubicalz", founders: "Yoav Kimchy", domain: "Quantum computing · hardware and software" },
    { name: "Queen", founders: "Yaniv Harel", domain: "Quantum security" },
    { name: "QSphera", founders: "Shiraz Adin", domain: "Quantum software · optimization" },
    { name: "PhotoniQx", founders: "Ilan Reingold · Prof. Ron Folman", domain: "Photonic interconnects for AI and quantum" },
    { name: "TrafixCT", founders: "Aviel Sela", domain: "Quantum software · optimization" },
  ],
  apply: [
    "A short pitch deck",
    "A short document: technology brief (problem, solution, physical phenomenon), venture stage, IP status, and founders with LinkedIn and Google Scholar links",
    "What you are looking for in Leap",
    "Full contact details",
    "Additional materials if available: academic paper, demo video, GitHub",
  ],
  note: "The program is intended for Israeli companies and entrepreneurs only.",
};

export const fellows = {
  title: "Quantum Fellows",
  intro:
    "Israel's quantum forum for senior decision-makers. Its mission is to build awareness at the very top of the market, among the CEOs and C-level executives who set strategy, of both the threats and the opportunities of the quantum revolution, before the window to act closes.",
  table:
    "Quantum Fellows is intentionally small and senior. Membership is limited exclusively to CEOs and C-level executives, so every conversation is a peer conversation, not a lecture.",
  sectors: ["Banking", "Energy", "Telecom", "Defense", "Logistics", "Government"],
  formats: [
    {
      title: "Lab visits",
      body: "On-site visits to leading quantum labs and companies: seeing the technology in action, not just hearing about it.",
    },
    {
      title: "Investor meetings",
      body: "Sessions with the investors backing the quantum field, unpacking where value is being created and how to think about ROI in a technology that isn't fully mature yet.",
    },
    {
      title: "Regulator & government briefings",
      body: "Direct engagement with the regulators and government bodies setting national quantum policy, before the rules are finalized.",
    },
  ],
  manager: "Ziv Kagan",
};

export const workshop = {
  title: "Executive workshop for companies",
  intro:
    "Deloitte and Qubit-IL have partnered on a professional workshop that helps organizations enter the quantum field with confidence and plan their first steps toward quantum readiness. Designed for senior executives.",
  facts: [
    ["Format", "Hands-on workshop"],
    ["Duration", "3–4 hours"],
    ["Location", "Deloitte, Tel Aviv"],
    ["Group", "5–25 participants"],
    ["Languages", "Hebrew & English"],
  ] as Fact[],
  stages: [
    { title: "Introduction to the quantum world", body: "Core concepts, principles, and the technological promise." },
    { title: "The business potential of quantum", body: "Investments, relevant industries, and implications across domains." },
    { title: "Quantum in your industry", body: "Use cases and opportunities tailored to your sector." },
    {
      title: "Your company and quantum",
      body: "A hands-on look at your stakeholders and business activity, shaping a personalized operational plan.",
    },
  ],
};

export const lectures = {
  title: "Free quantum lectures for schools",
  intro:
    "Free quantum lectures for middle and high schools across Israel, delivered in Hebrew, on-site at your school. The next generation of quantum scientists is sitting in your classroom.",
  facts: [
    ["Format", "45–60 minute lecture"],
    ["Cost", "Completely free"],
    ["Audience", "Grades 7–12"],
    ["Language", "Hebrew"],
  ] as Fact[],
  topics: [
    ["What is quantum computing", "A clear, intuitive intro, no physics degree required."],
    ["Foundational concepts", "Qubits, superposition, and entanglement explained."],
    ["Bit vs. qubit", "Why qubits change what computers can do."],
    ["Interference", "How quantum waves combine to find answers."],
    ["Coherence & decoherence", "Why quantum states are fragile, and powerful."],
    ["Future use cases", "Where quantum is heading and why it matters."],
    ["Israel vs. the world", "Where Israel stands in the global quantum race."],
    ["Q&A", "Open discussion with the students."],
  ] as Fact[],
};
