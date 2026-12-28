import { commitTransaction, createLocalReq, initTransaction, killTransaction, type Payload } from "payload";
import { type JobItem, jobs } from "@/content/jobs";
import type { Job } from "@/payload-types";
import { SKIP_REVALIDATE } from "../hooks/revalidate";
import { aboutToRichText } from "./events";

/** A Job from src/content as Payload stores it, at this Company. */
export const jobData = (j: JobItem, company: number) => ({
  title: j.title,
  company,
  description: aboutToRichText(j.description) as Job["description"],
  requirements: aboutToRichText(j.requirements),
  location: j.location,
  type: j.type,
  tags: j.tags.map((tag) => tag.replaceAll(" ", "-") as NonNullable<Job["tags"]>[number]),
  state: j.state,
  applyLink: j.applyLink ?? null,
  applyEmail: j.applyEmail ?? null,
  postedAt: `${j.posted}T12:00:00.000Z`,
  legacyId: j.legacyId,
});

/**
 * Copies the old site's Jobs from src/content, each matched to its Company by name.
 *
 * Keyed by the old site's id: rerunning updates each one in place and creates no duplicates. A full run overwrites
 * edits made in /admin; `onlyIfEmpty` (used at build) never touches existing data. Runs outside Next.js, so it
 * skips page revalidation, and in one transaction, so a failed run (a missing Company, say) saves nothing.
 */
export async function seedJobs(payload: Payload, { onlyIfEmpty = false }: { onlyIfEmpty?: boolean } = {}) {
  if (onlyIfEmpty) {
    const { totalDocs } = await payload.count({ collection: "jobs" });
    // Deleting the last Job in /admin mustn't bring the old ones back at the next build.
    const { totalDocs: deleted } = await payload.count({
      collection: "audit-log",
      where: { collection: { equals: "jobs" }, action: { equals: "deleted" } },
    });
    if (totalDocs + deleted > 0) return { created: 0, updated: 0, skipped: true };
  }

  const req = await createLocalReq({ context: SKIP_REVALIDATE }, payload);
  await initTransaction(req);
  try {
    let created = 0;
    let updated = 0;
    for (const j of jobs) {
      const company = (
        await payload.find({ collection: "companies", where: { name: { equals: j.company } }, limit: 1, depth: 0, req })
      ).docs[0];
      if (!company) throw new Error(`No Company named "${j.company}" for the Job "${j.title}".`);
      const data = jobData(j, company.id);
      const existing = await payload.find({ collection: "jobs", where: { legacyId: { equals: j.legacyId } }, limit: 1, depth: 0, req });
      if (existing.docs[0]) {
        await payload.update({ collection: "jobs", id: existing.docs[0].id, data, req });
        updated++;
      } else {
        await payload.create({ collection: "jobs", data, req });
        created++;
      }
    }
    await commitTransaction(req);
    return { created, updated, skipped: false };
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}
