import { createHash, timingSafeEqual } from "node:crypto";
import type { PayloadRequest, TaskConfig } from "payload";
import { closeJobs } from "./close-jobs";

/**
 * Payload's jobs queue: tasks queued now to run later. The spec calls them *queued tasks*, never "jobs",
 * so they aren't confused with Jobs, the open positions.
 *
 * Nothing runs them inside a request. A Vercel Schedule (`vercel.json`) calls `GET /api/payload-jobs/run`
 * every 15 minutes, and Vercel sends `Authorization: Bearer $CRON_SECRET` with each call. On Hobby each run
 * lands anywhere in a 15-minute window, so a task can run up to about 30 minutes after it's due.
 *
 * The schedule calls a public path rather than a private function target because the endpoint is Payload's own
 * route, which Vercel's docs don't show working as a function target. The secret is therefore the only guard: if
 * it leaks, set a new random `CRON_SECRET` (16+ characters) in Vercel and redeploy.
 */

/** Only the scheduler may run queued tasks: the call must carry `CRON_SECRET`. Without the variable, nobody may. */
export function isScheduler(req: Pick<PayloadRequest, "headers">): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = req.headers.get("authorization") ?? "";
  // Hashing first gives equal lengths, so the comparison takes the same time whatever was sent.
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(given), digest(`Bearer ${secret}`));
}

/**
 * Does nothing. Tests queue it to check the runner and the scheduler's call without depending on any real task.
 * The real tasks: scheduled publish (`./scheduled-publish.ts`, added by Payload) and closing Jobs past their
 * closing date (`./close-jobs.ts`), with orphan file cleanup to come.
 */
const heartbeat: TaskConfig<{ input: Record<string, never>; output: Record<string, never> }> = {
  slug: "heartbeat",
  handler: async () => ({ output: {} }),
};

export const jobs = {
  access: { run: ({ req }: { req: PayloadRequest }) => isScheduler(req) },
  tasks: [heartbeat, closeJobs],
};
