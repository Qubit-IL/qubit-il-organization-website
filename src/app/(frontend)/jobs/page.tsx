import type { Metadata } from "next";
import { JobCard } from "@/components/jobs/JobCard";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button, Section, cx, type } from "@/components/ui/primitives";
import { getJobs } from "@/payload/queries/cached";

export const metadata: Metadata = {
  title: "Quantum Jobs",
  description: "Open positions at the companies building Israel's quantum ecosystem.",
};

export default async function JobsPage() {
  const jobs = await getJobs();
  return (
    <>
      <PageHeader
        art="fridge"
        eyebrow="Jobs"
        title="Work in quantum"
        intro="Open positions at the companies building Israel's quantum ecosystem."
      />

      <Section id="open">
        {jobs.length > 0 ? (
          <div className="grid gap-6">
            {jobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        ) : (
          <p className={cx("text-center", type.lead)}>No open positions right now. Check back soon.</p>
        )}
      </Section>

      <Section
        id="post"
        tone="surface"
        align="center"
        title="Hiring in quantum?"
        intro="Write to us to add your open positions to this page."
        action={<Button href="/contact">Contact us</Button>}
      />
    </>
  );
}
