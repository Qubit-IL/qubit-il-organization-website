/**
 * Organizations shown in logo grids (Ecosystem and About pages).
 * Logo files live in /public/images/ecosystem and are white-on-transparent,
 * so they are always displayed on a dark band.
 */

export type Org = {
  name: string;
  logo: string;
  href?: string;
  /** Qubit-IL member (shown on the About page under "Members"). */
  member?: boolean;
};

const logo = (file: string) => `/images/ecosystem/${file}`;

export const partners: Org[] = [
  { name: "Harel GUTS Innovation Hub", logo: logo("harel-guts.png") },
  { name: "Deloitte", logo: logo("deloitte.png") },
  { name: "Malam Team", logo: logo("malam-team.png") },
];

export const companies: Org[] = [
  { name: "Classiq", logo: logo("classiq.png"), href: "https://www.classiq.io", member: true },
  { name: "Quantum Machines", logo: logo("quantum-machines.png"), href: "https://www.quantum-machines.co" },
  { name: "Quantum Source", logo: logo("quantum-source.png"), href: "https://www.qs-labs.com/", member: true },
  { name: "Quantum Art", logo: logo("quantum-art.png"), href: "https://www.quantum-art.tech/", member: true },
  { name: "Qedma", logo: logo("qedma.png"), href: "https://www.qedma.com" },
  { name: "QuamCore", logo: logo("quamcore.png"), href: "https://www.quamcore.com/", member: true },
  { name: "Q-Factor", logo: logo("q-factor.png"), href: "https://q-factor.com/", member: true },
  { name: "Qarakal", logo: logo("qarakal.png"), href: "https://qarakal.ai/", member: true },
  { name: "Quantum Transistors", logo: logo("quantum-transistors.png"), href: "https://quantumtransistors.com/", member: true },
  { name: "QuantyMize", logo: logo("quantymize.png"), href: "http://quantymize.com", member: true },
  { name: "HEQA Security", logo: logo("heqa.png"), href: "https://heqa-sec.com/", member: true },
  { name: "QIZ Security", logo: logo("qiz.png"), href: "https://qizsecurity.com/", member: true },
  { name: "Dream Security", logo: logo("dream-security.svg"), href: "https://www.dreamgroup.com/", member: true },
  { name: "ROSH Electroptics", logo: logo("rosh.png"), href: "https://roshelop.co.il/", member: true },
  { name: "QOMBAT", logo: logo("qombat.png"), href: "https://www.qombat.ltd/" },
  { name: "QuantumXLabs", logo: logo("quantumxlabs.png"), href: "https://quantumxlabs.xyz/" },
  { name: "QDM Tech", logo: logo("qdm.png"), href: "https://www.qdm-tech.com/" },
  { name: "Raicol Crystals", logo: logo("raicol-crystals.png"), href: "https://raicol.com/" },
  { name: "TQS (Tabor Quantum Solutions)", logo: logo("tqs.png") },
  { name: "SpinFlex", logo: logo("spinflex.png"), href: "https://spin-flex.com/" },
  { name: "QuantumPulse Technologies", logo: logo("quantumpulse-technologies.png"), href: "https://quantumpulse.ltd/" },
];

export const academia: Org[] = [
  { name: "Technion – Israel Institute of Technology", logo: logo("technion.png"), href: "https://www.technion.ac.il" },
  { name: "Weizmann Institute of Science", logo: logo("weizmann.png"), href: "https://www.weizmann.ac.il" },
  { name: "Tel Aviv University", logo: logo("tel-aviv-university.png"), href: "https://www.tau.ac.il" },
  { name: "Hebrew University of Jerusalem", logo: logo("hebrew-university.png"), href: "https://www.huji.ac.il" },
  { name: "Bar-Ilan University", logo: logo("bar-ilan-university.png") },
  { name: "Ben-Gurion University of the Negev", logo: logo("ben-gurion-university.png") },
  { name: "Ariel University", logo: logo("ariel-university.png") },
];
