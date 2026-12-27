import type { Payload, PayloadRequest, TaskConfig } from "payload";
import { israelDay } from "@/lib/events";

/** Closes every Open Job whose closing date, its last day to apply, is over in Israel. Returns how many. */
export async function closeExpiredJobs(payload: Payload, now = new Date(), req?: PayloadRequest): Promise<number> {
  const { docs } = await payload.find({
    collection: "jobs",
    where: { and: [{ state: { equals: "open" } }, { closingDate: { less_than: now.toISOString() } }] },
    depth: 0,
    limit: 0,
    pagination: false,
    req,
  });
  const over = docs.filter((job) => job.closingDate && israelDay(job.closingDate) < israelDay(now));
  for (const { id } of over) await payload.update({ collection: "jobs", id, data: { state: "closed" }, depth: 0, req });
  return over.length;
}

/** The queued task that does it, every hour. */
export const closeJobs: TaskConfig<{ input: Record<string, never>; output: { closed: number } }> = {
  slug: "closeJobs",
  label: "Close Jobs past their closing date",
  outputSchema: [{ name: "closed", type: "number", required: true }],
  schedule: [{ cron: "0 * * * *", queue: "default" }],
  handler: async ({ req }) => ({ output: { closed: await closeExpiredJobs(req.payload, new Date(), req) } }),
};
