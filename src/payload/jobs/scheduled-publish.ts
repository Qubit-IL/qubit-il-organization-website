import type { CollectionSlug, SanitizedConfig, TaskHandler } from "payload";
import { actAs, type ActingUser } from "../access/act-as";
import { SCHEDULED_TASK_STRATEGY } from "../access/can";

/**
 * Scheduled publish: the Publish button's ▾ → Schedule queues Payload's `schedulePublish` task, and the scheduler
 * runs it once its time has passed (see `./index.ts`).
 *
 * Payload's own handler publishes as the person who scheduled it, but loads them straight from the database. To
 * `can()` that looks like an Admin or Editor who hasn't entered their authenticator code, so every scheduled
 * publish would be refused. This handler replaces it. It acts as the person through `actAs`, marked with
 * `SCHEDULED_TASK_STRATEGY`, which `can()` accepts in place of the code: they entered it when they scheduled.
 * Everything else is still checked at run time, so a person turned off or stripped of the Role in the meantime
 * publishes nothing.
 *
 * Only publishing is offered. The spec has no scheduled unpublish, so a queued unpublish fails rather than run.
 */
type Input = {
  type?: "publish" | "unpublish" | null;
  doc?: { relationTo: CollectionSlug; value: string | number } | null;
  global?: string | null;
  user?: { relationTo: string; value: string | number } | null;
};

const handler: TaskHandler<{ input: Input; output: Record<string, never> }> = async ({ input, req }) => {
  if (input.type === "unpublish") throw new Error("There is no scheduled unpublish. Unpublish from the Publish button's menu.");
  if (!input.doc) throw new Error("Scheduled publish is offered only for collection records.");
  if (!input.user || typeof input.user !== "object") throw new Error("A scheduled publish must say who scheduled it.");

  const { payload } = req;
  const account = await payload.findByID({ collection: input.user.relationTo as CollectionSlug, id: input.user.value, depth: 0 });
  const user = { ...account, collection: input.user.relationTo, _strategy: SCHEDULED_TASK_STRATEGY } as ActingUser;

  // The queued value is always a string; turn it back into the collection's id type.
  const collection = input.doc.relationTo;
  const idType = payload.collections[collection]?.customIDType ?? payload.db.defaultIDType;
  const id = idType === "number" ? Number(input.doc.value) : input.doc.value;

  await actAs(payload, user).update({ collection, id, data: { _status: "published" }, depth: 0 });
  return { output: {} };
};

/** Puts this handler in place of Payload's. Payload adds its task while building the config, so this runs after. */
export async function withScheduledPublish(config: Promise<SanitizedConfig>): Promise<SanitizedConfig> {
  const built = await config;
  const task = built.jobs.tasks?.find((t) => t.slug === "schedulePublish");
  if (!task) throw new Error("No schedulePublish task: is schedulePublish on for a collection?");
  task.handler = handler as typeof task.handler;
  return built;
}
