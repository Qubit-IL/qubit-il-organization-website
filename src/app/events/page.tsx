import type { Metadata } from "next";
import { PageHeader, SplitSection } from "@/components/ui/PageHeader";
import { Container } from "@/components/ui/primitives";
import { MediaCard } from "@/components/ui/MediaCard";
import { series } from "@/content/home";

export const metadata: Metadata = {
  title: "Events",
  description: "Summits, workshops and public lectures.",
};

// Placeholder events — replace with your calendar.
const events = [
  { date: "Jan 15, 2027", title: "Intro to quantum computing workshop", place: "Online", kind: "Workshop" },
  { date: "Feb 8, 2027", title: "Quantum Foundations — Part 4: Sensing the world", place: "Main auditorium", kind: "Lecture" },
  { date: "Mar 3, 2027", title: "Grant application Q&A session", place: "Online", kind: "Info session" },
  { date: "May 18–20, 2027", title: "Quantum Summit 2027", place: "Conference center", kind: "Summit" },
];

export default function EventsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Events"
        title="Meet the community"
        intro="Workshops, public lectures and our annual summit — most events are free and open to everyone."
      />

      <SplitSection id="upcoming" title="Upcoming events">
        <ul className="divide-y divide-line border-y border-line">
          {events.map((e) => (
            <li key={e.title} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr_auto] sm:items-center sm:gap-6">
              <span className="text-sm font-semibold text-accent">{e.date}</span>
              <span>
                <span className="block font-semibold text-ink">{e.title}</span>
                <span className="text-sm">{e.place}</span>
              </span>
              <span className="w-fit rounded-full border border-line px-3 py-1 text-xs">{e.kind}</span>
            </li>
          ))}
        </ul>
      </SplitSection>

      <section id="series" className="scroll-mt-20 py-16 sm:py-20">
        <Container>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{series.title}</h2>
          <p className="mt-3 max-w-2xl text-muted">{series.intro}</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {series.items.map((item) => (
              <MediaCard key={item.title} {...item} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
