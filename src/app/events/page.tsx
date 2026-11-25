import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/primitives";
import { MediaCard } from "@/components/ui/MediaCard";
import type { MediaSpec } from "@/components/ui/Media";

export const metadata: Metadata = {
  title: "Events",
  description: "Connect with Israel's quantum community through workshops, conferences, and meetups.",
};

type EventItem = { date: string; title: string; place: string; kind: string; href?: string };

const upcoming: EventItem[] = [
  {
    date: "Dec 14, 2026",
    title: "Golden Qubit 2026: Annual Gala & Qubit Awards",
    place: "Venue to be announced",
    kind: "Gala",
  },
];

const past: EventItem[] = [
  { date: "Nov 16, 2026", title: "DeepTech Week: Quantum, from Promise to Practice", place: "Tel Aviv", kind: "Panel", href: "https://luma.com/r2bs7ojx" },
  { date: "Nov 11, 2026", title: "Cyber Week panel: Digital Identity in the Post-Quantum Era", place: "Tel Aviv University", kind: "Panel" },
  { date: "Nov 2–4, 2026", title: "Israel Quantum Fellows #4: Follow the Qubits", place: "Zurich, Switzerland", kind: "Delegation" },
  { date: "Nov 1–5, 2026", title: "Quantum Delegation to South Germany & Austria", place: "Frankfurt, Stuttgart/Ulm, Munich, Innsbruck", kind: "Delegation" },
  { date: "Nov 1, 2026", title: "HERizon Quantum Day", place: "Quantum Machines", kind: "Community day" },
  { date: "Oct 28–29, 2026", title: "TECH1 2026 (community partner)", place: "Expo Tel Aviv · Suzanne Dellal Centre", kind: "Conference" },
  { date: "Oct 21–22, 2026", title: "Techritory Forum: Qubit-IL CEO speaks in Riga", place: "Riga, Latvia", kind: "Conference" },
  { date: "Oct 11, 2026", title: "Quantum computing for drug discovery & development", place: "Startup Nation Central", kind: "Meetup" },
  { date: "Aug 17, 2026", title: "First meetup of the Society of Physicists in Israel Network", place: "Classiq offices, Tel Aviv", kind: "Meetup" },
  { date: "Jun 24, 2026", title: "Meetup: quantum sensing for aging research", place: "Tel Aviv", kind: "Meetup" },
  { date: "May 28, 2026", title: "Hands-on Quantum Coding", place: "Ramat Gan", kind: "Workshop" },
  { date: "Jan 27, 2026", title: "The Era of Quantum Innovations at the SPARKS Innovation Festival", place: "Expo TLV, Hall L", kind: "Showcase" },
  { date: "Dec 1, 2025", title: "An Evening with Nobel laureate Prof. John Martinis", place: "Classiq Offices & Dubnov Gallery", kind: "Gala" },
  { date: "Nov 5, 2025", title: "Quantum in Deep Tech Week 2025", place: "Cohen Pearl Law Firm", kind: "Conference" },
];

const highlights: { title: string; body: string; meta: string; link: { label: string; href: string }; media: MediaSpec }[] = [
  {
    title: "Israel Quantum Fellows #4: Follow the Qubits",
    body: "Israeli CEOs and C-level executives visited IBM Research Zurich and the ETH Zurich Quantum Center. Sponsored by Malam Team.",
    meta: "Nov 2–4, 2026 · Zurich",
    link: { label: "Read more", href: "/news/quantum-fellows-zurich" },
    media: { src: "/images/events/2026-11-02-fellows-zurich.jpg", alt: "Quantum Fellows: Follow the Qubits banner, Zurich 2026" },
  },
  {
    title: "DeepTech Week: Quantum, from Promise to Practice",
    body: "Researchers, founders and investors on what is working in quantum today. Co-hosted by Qubit-IL, Deloitte Catalyst and Konnect.",
    meta: "Nov 16, 2026 · Tel Aviv",
    link: { label: "Event page", href: "https://luma.com/r2bs7ojx" },
    media: { src: "/images/events/2026-11-16-deeptech-week.jpg", alt: "Quantum: from Promise to Practice, DeepTech Week banner" },
  },
  {
    title: "HERizon Quantum Day",
    body: "Women in Tech Israel, in partnership with Qubit-IL, brought Israel's quantum ecosystem together for a day at Quantum Machines.",
    meta: "Nov 1, 2026 · Quantum Machines",
    link: { label: "Get involved", href: "/contact" },
    media: { src: "/images/events/2026-11-01-herizon-quantum-day.jpg", alt: "HERizon Quantum Day banner, Women in Tech Israel and Qubit-IL" },
  },
  {
    title: "Cyber Week: Digital Identity in the Post-Quantum Era",
    body: "At Cyber Week, Tel Aviv University, Qubit-IL CEO Tami Mazel Shachar moderated a panel on digital identity after quantum.",
    meta: "Nov 11, 2026 · Tel Aviv University",
    link: { label: "Past events", href: "#past" },
    media: { src: "/images/events/2026-11-11-cyber-week-panel.jpg", alt: "Cyber Week panel banner: Digital Identity in the Post-Quantum Era" },
  },
  {
    title: "An Evening with Prof. John Martinis",
    body: "Nobel Prize laureate Prof. John Martinis met Israel's quantum community: a CEO forum, a community Q&A and a cocktail gala.",
    meta: "Dec 1, 2025 · Tel Aviv",
    link: { label: "Talks on YouTube", href: "https://www.youtube.com/@QubitIL" },
    media: { src: "/images/events/2025-12-01-john-martinis.jpg", alt: "Fireside chat with John Martinis, 2025 Nobel laureate in physics" },
  },
  {
    title: "Quantum in Deep Tech Week 2025",
    body: "A half-day conference with panels on quantum startups, IP trends, venture capital, and corporate adoption of quantum technology.",
    meta: "Nov 5, 2025 · Tel Aviv",
    link: { label: "See all events", href: "#past" },
    media: { src: "/images/events/2025-11-05-deep-tech-week.jpg", alt: "A crystal sphere with a gold quantum computer inside, Quantum in Deep Tech Week 2025" },
  },
];

function EventList({ items }: { items: EventItem[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((e) => (
        <li key={e.title} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr_auto] sm:items-center sm:gap-6">
          <span className="text-sm font-semibold text-accent">{e.date}</span>
          <span>
            {e.href ? (
              <a href={e.href} target="_blank" rel="noreferrer" className="block font-semibold text-ink hover:underline">
                {e.title}
              </a>
            ) : (
              <span className="block font-semibold text-ink">{e.title}</span>
            )}
            <span className="text-sm">{e.place}</span>
          </span>
          <span className="w-fit rounded-full border border-line px-3 py-1 text-xs">{e.kind}</span>
        </li>
      ))}
    </ul>
  );
}

export default function EventsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Events"
        title="Meet the community"
        intro="Connect with Israel's quantum community through workshops, conferences, delegations and meetups. 50+ events hosted, and counting."
      />

      <SplitSection id="upcoming" title="Upcoming events">
        <EventList items={upcoming} />
        <p className="mt-6 text-sm">
          More dates are announced in our{" "}
          <a href="https://qubitil.substack.com/subscribe" target="_blank" rel="noreferrer" className="text-accent underline">
            weekly newsletter
          </a>
          .
        </p>
      </SplitSection>

      <section id="series" className="scroll-mt-20 border-b border-line py-16 sm:py-20">
        <Container>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Recent highlights</h2>
          <p className="mt-3 max-w-2xl text-muted">A look at where the community has been gathering.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {highlights.map((item) => (
              <MediaCard key={item.title} {...item} />
            ))}
          </div>
        </Container>
      </section>

      <SplitSection id="past" title="Past events">
        <EventList items={past} />
      </SplitSection>
    </>
  );
}
