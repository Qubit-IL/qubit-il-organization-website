import type { Payload } from "payload";
import type { Company, Job, Media } from "@/payload-types";
import { companyTags } from "../collections/Companies";
import { jobTypes } from "../collections/Jobs";

/** An Open Job as the site shows it. */
export type JobView = {
  id: number;
  title: string;
  company: { name: string; logo?: string };
  location?: string;
  type: string;
  tags: string[];
  description: Job["description"];
  requirements?: NonNullable<Job["requirements"]>;
  applyLink?: string;
  applyEmail?: string;
};

const labelOf = (options: readonly { label: string; value: string }[], value: string) =>
  options.find((o) => o.value === value)?.label ?? value;

/** Every Open Job, newest first. Jobs of a Company that isn't published are left out. A public read, so it skips access checks. */
export async function findOpenJobs(payload: Payload): Promise<JobView[]> {
  const { docs } = await payload.find({
    collection: "jobs",
    where: { state: { equals: "open" } },
    sort: ["-postedAt", "title"],
    depth: 2,
    limit: 0,
    pagination: false,
  });
  return docs.flatMap((job) => {
    const company = job.company as Company | null;
    if (!company || typeof company !== "object" || company._status !== "published") return [];
    return {
      id: job.id,
      title: job.title,
      company: { name: company.name, logo: (company.logo as Media | null)?.url ?? undefined },
      location: job.location || undefined,
      type: labelOf(jobTypes, job.type),
      tags: (job.tags ?? []).map((tag) => labelOf(companyTags, tag)),
      description: job.description,
      requirements: job.requirements ?? undefined,
      applyLink: job.applyLink || undefined,
      applyEmail: job.applyEmail || undefined,
    };
  });
}
