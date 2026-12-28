/**
 * Organizations shown in logo grids (Ecosystem and About pages).
 * Logo files live in /public/images/ecosystem and are white-on-transparent,
 * so they are always displayed on a dark band.
 */

export type Org = {
  name: string;
  logo: string;
  href?: string;
  /** Qubit-IL member (shown under "Members" on the About and Ecosystem pages). */
  member?: boolean;
  /** Set for early-stage startups that aren't Members: LEAP graduates (with their cohort) and emerging startups. */
  startup?: { tier: "leap-graduate"; cohort: number } | { tier: "emerging-startup" };
  /** Technology areas, used to filter the company directory. */
  tags?: Tag[];
};

/** Directory filters, in display order (mirrors qubit-il.com/ecosystem). */
export const tags = ["hardware", "software", "communication", "cryptography", "error mitigation", "sensing"] as const;
export type Tag = (typeof tags)[number];

const logo = (file: string) => `/images/ecosystem/${file}`;

export const partners: Org[] = [
  { name: "Harel GUTS Innovation Hub", logo: logo("harel-guts.png") },
  { name: "Deloitte", logo: logo("deloitte.png") },
];

export const companies: Org[] = [
  { name: "Classiq", logo: logo("classiq.png"), href: "https://www.classiq.io", member: true, tags: ["software"] },
  { name: "Quantum Machines", logo: logo("quantum-machines.png"), href: "https://www.quantum-machines.co", tags: ["hardware", "software"] },
  { name: "Quantum Source", logo: logo("quantum-source.png"), href: "https://www.qs-labs.com/", member: true, tags: ["hardware"] },
  { name: "Quantum Art", logo: logo("quantum-art.png"), href: "https://www.quantum-art.tech/", member: true, tags: ["hardware"] },
  { name: "Qedma", logo: logo("qedma.png"), href: "https://www.qedma.com", member: true, tags: ["software", "error mitigation"] },
  { name: "QuamCore", logo: logo("quamcore.png"), href: "https://www.quamcore.com/", member: true, tags: ["hardware"] },
  { name: "Q-Factor", logo: logo("q-factor.png"), href: "https://q-factor.com/", member: true, tags: ["hardware"] },
  { name: "Qarakal", logo: logo("qarakal.png"), href: "https://qarakal.ai/", member: true, tags: ["hardware", "software"] },
  { name: "Quantum Transistors", logo: logo("quantum-transistors.png"), href: "https://quantumtransistors.com/", member: true, tags: ["hardware"] },
  { name: "QuantyMize", logo: logo("quantymize.png"), href: "http://quantymize.com", member: true, tags: ["software"] },
  { name: "HEQA Security", logo: logo("heqa.png"), href: "https://heqa-sec.com/", member: true, tags: ["communication", "cryptography"] },
  { name: "QIZ Security", logo: logo("qiz.png"), href: "https://qizsecurity.com/", member: true, tags: ["cryptography"] },
  { name: "Dream Security", logo: logo("dream-security.svg"), href: "https://www.dreamgroup.com/", member: true },
  { name: "ROSH Electroptics", logo: logo("rosh.png"), href: "https://roshelop.co.il/", member: true, tags: ["hardware"] },
  { name: "QOMBAT", logo: logo("qombat.png"), href: "https://www.qombat.ltd/", tags: ["cryptography"] },
  { name: "QuantumXLabs", logo: logo("quantumxlabs.png"), href: "https://quantumxlabs.xyz/", member: true, tags: ["hardware", "software", "cryptography", "sensing"] },
  { name: "QDM Tech", logo: logo("qdm.png"), href: "https://www.qdm-tech.com/", tags: ["hardware"] },
  { name: "Raicol Crystals", logo: logo("raicol-crystals.png"), href: "https://raicol.com/", tags: ["hardware"] },
  { name: "TQS (Tabor Quantum Solutions)", logo: logo("tqs.png"), tags: ["hardware"] },
  { name: "SpinFlex", logo: logo("spinflex.png"), href: "https://spin-flex.com/", tags: ["hardware", "sensing"] },
  { name: "Quantum Pulse", logo: logo("quantum-pulse.svg"), href: "https://quantumpulse.ventures/", member: true, tags: ["hardware"] },
  { name: "IonQ", logo: logo("ionq.svg"), href: "https://ionq.com", member: true, tags: ["hardware"] },
  { name: "Qlerate", logo: logo("qlerate.svg"), href: "https://qlerate.com", member: true, tags: ["software"] },
  { name: "Q.security", logo: logo("q-security.svg"), href: "https://www.q.security", member: true, tags: ["cryptography"] },
  { name: "Qryptonite", logo: logo("qryptonite.svg"), href: "https://qryptonite.ai", member: true, tags: ["cryptography"] },
];

/** Early-stage startups, shown in their own panel and left out of the Members and the company directory. */
export const startups: Org[] = [
  { name: "Qubicalz", logo: logo("qubicalz.png"), href: "https://qubicalz.com", startup: { tier: "leap-graduate", cohort: 1 } },
  { name: "Queen", logo: logo("queen.png"), startup: { tier: "leap-graduate", cohort: 1 } },
  { name: "QSphera", logo: logo("qsphera.png"), startup: { tier: "leap-graduate", cohort: 1 } },
  { name: "PhotoniQx", logo: logo("photoniqx.png"), startup: { tier: "leap-graduate", cohort: 1 } },
  { name: "TrafixCT", logo: logo("trafixct.png"), href: "https://trafixct.com", startup: { tier: "leap-graduate", cohort: 1 } },
];

export const academia: Org[] = [
  { name: "Technion – Israel Institute of Technology", logo: logo("technion.png"), href: "https://www.technion.ac.il" },
  { name: "Weizmann Institute of Science", logo: logo("weizmann.png"), href: "https://www.weizmann.ac.il" },
  { name: "Tel Aviv University", logo: logo("tel-aviv-university.png"), href: "https://www.tau.ac.il" },
  { name: "Hebrew University of Jerusalem", logo: logo("hebrew-university.png"), href: "https://www.huji.ac.il" },
  { name: "Bar-Ilan University", logo: logo("bar-ilan-university.png"), href: "https://www.biu.ac.il" },
  { name: "Ben-Gurion University of the Negev", logo: logo("ben-gurion-university.png"), href: "https://www.bgu.ac.il" },
  { name: "Ariel University", logo: logo("ariel-university.png"), href: "https://www.ariel.ac.il" },
];
