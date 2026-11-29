/**
 * About page content. People mirror https://qubit-il.com/about (Who's Who, Our Team, Board Members).
 * Portraits live in /public/images/team, named by slug.
 */

export type Person = {
  name: string;
  /** Omitted for team members the org site lists without a title. */
  role?: string;
  photo: string;
  linkedin?: string;
};

const photo = (slug: string) => `/images/team/${slug}.jpg`;
const li = (handle: string) => `https://www.linkedin.com/in/${handle}/`;

export const mission = {
  title: "Our mission",
  intro:
    "Founded to bridge the gap between academia and industry, we provide a platform for knowledge sharing, networking, and collaboration. Our mission is to establish Israel as a global leader in the quantum era by fostering innovation, supporting startups, and developing the next generation of quantum talent.",
  media: { src: "/images/photos/collaboration.jpg", alt: "Researchers collaborating around a table" },
  values: [
    {
      title: "Mission-driven",
      body: "Accelerating Israel's quantum technology ecosystem through education, collaboration, and community building.",
    },
    {
      title: "Community-focused",
      body: "Bringing together researchers, entrepreneurs, students, and industry leaders to foster innovation and knowledge sharing.",
    },
    {
      title: "Future-oriented",
      body: "Building the foundation for Israel's leadership in the quantum era, preparing the next generation of quantum innovators.",
    },
  ],
};

/** Who's Who: the CEO and the chair of the board. */
export const leadership: Person[] = [
  { name: "Tami Mazel Shachar", role: "CEO", photo: photo("tami-mazel-shachar"), linkedin: li("tami-mazel-shachar-348b491a") },
  { name: "Gal Bar Dea", role: "Chairman of the Board", photo: photo("gal-bar-dea"), linkedin: li("galbardea") },
];

export const board: Person[] = [
  { name: "Shir Lichtig", role: "Founder & Board Member", photo: photo("shir-lichtig"), linkedin: li("shir-peri") },
  { name: "Shai Lev", role: "Founder & Board Member", photo: photo("shai-lev"), linkedin: li("shai-lev-b420079") },
  { name: "Ayal Itzkovitz", role: "Board Member", photo: photo("ayal-itzkovitz"), linkedin: li("ayali") },
  { name: "Dorit Dor", role: "Board Member", photo: photo("dorit-dor"), linkedin: li("dorit-dor-by49") },
  { name: "Iday Keynan", role: "Board Member", photo: photo("iday-keynan"), linkedin: li("idan-keynan") },
  { name: "Tomer Diari", role: "Board Member", photo: photo("tomer-diari"), linkedin: li("diari") },
];

export const team: Person[] = [
  { name: "Calanit Ozeri", role: "COO", photo: photo("calanit-ozeri"), linkedin: li("calanit-ozeri-7125394") },
  { name: "Dror Pezo", photo: photo("dror-pezo"), linkedin: li("dror-pezo-b82b31138") },
  { name: "Yahel Cohen", photo: photo("yahel-cohen"), linkedin: li("yahelcohen") },
  { name: "Zafrir Levy", photo: photo("zafrir-levy"), linkedin: li("zafrir-levy-138293") },
  { name: "Shiraz Adin", photo: photo("shiraz-adin"), linkedin: li("shirazadin") },
  { name: "Nir Halachmi", photo: photo("nir-halachmi"), linkedin: li("nir-halachmi-a937302") },
  { name: "Nadav Ben Ami", photo: photo("nadav-ben-ami"), linkedin: li("nba13") },
  { name: "Chen Gadi Abudi", photo: photo("chen-gadi-abudi"), linkedin: li("chen-gadi-abudi-25245b142") },
  { name: "Avichai Ben Lulu", photo: photo("avichai-ben-lulu"), linkedin: li("avichaybenlulu") },
  { name: "Roy Lehana", photo: photo("roy-lehana") },
  { name: "Gideon Kafri", photo: photo("gideon-kafri"), linkedin: li("gideon-kafri") },
  { name: "Dafna Meir", photo: photo("dafna-meir"), linkedin: li("dafna-meir-557bb7266") },
  { name: "Liron Avraham", photo: photo("liron-avraham"), linkedin: li("liron-avraham-7465733b2") },
  { name: "Tomer Bouhnik", photo: photo("tomer-bouhnik"), linkedin: li("tomer-bouhnik") },
  { name: "Yehonathan Aron", photo: photo("yehonathan-aron"), linkedin: li("yehonathan-aron-8ab3363a3") },
  { name: "Eran Tsur", photo: photo("eran-tsur"), linkedin: li("erantsur") },
];

export const join = {
  title: "Join our mission",
  intro:
    "Through events, educational programs, and community initiatives, we're building an ecosystem where quantum ideas become reality. Be part of building Israel's quantum future.",
};
