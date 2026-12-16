import {
  createLocalReq,
  initTransaction,
  killTransaction,
  type CollectionSlug,
  type Endpoint,
  type Payload,
  type PayloadRequest,
  type SanitizedConfig,
  type TaskHandler,
} from "payload";
import { actAs, type ActingUser } from "../access/act-as";
import { can, SCHEDULED_TASK_STRATEGY, type Person } from "../access/can";
import type { Action } from "../access/permissions";
import { SKIP_REVALIDATE } from "../hooks/revalidate";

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

/**
 * The record's latest draft, if this person may edit it (and so publish or schedule it). Null otherwise, so the
 * endpoints below say nothing about records the person can't reach.
 */
async function editableDraft(payload: Payload, user: ActingUser, collection: CollectionSlug, id: number | string) {
  const doc = await actAs(payload, user)
    .findByID({ collection, id, draft: true, depth: 0, disableErrors: true })
    .catch(() => null);
  if (!doc || !can(user as Person, `${collection}.update` as Action, doc as unknown as Record<string, unknown>)) return null;
  return doc;
}

/**
 * Whether Publish would accept the record's latest draft right now: the Schedule drawer asks before queueing a
 * publish, so a draft that would fail is refused with the reason at once. It publishes for real inside a database
 * transaction and rolls it back, so the check is exactly Publish's (custom field rules run only on the server),
 * and nothing is saved, audited or revalidated.
 */
export async function checkPublishable(
  payload: Payload,
  user: ActingUser,
  collection: CollectionSlug,
  id: number | string,
): Promise<{ ok: true } | { ok: false; message: string } | null> {
  if (!(await editableDraft(payload, user, collection, id))) return null;
  const req = await createLocalReq({ user }, payload);
  await initTransaction(req);
  try {
    await actAs(payload, user).update({ collection, id, data: { _status: "published" }, depth: 0, req, context: SKIP_REVALIDATE });
    return { ok: true };
  } catch (err) {
    return { ok: false, message: sentence(err instanceof Error ? err.message : "Publish would refuse this draft") };
  } finally {
    await killTransaction(req);
  }
}

export type FailedScheduledPublish = { id: number | string; waitUntil: string; message: string };

/** Payload's messages have no full stop ("… > Start date"); the drawer puts more text after them. */
const sentence = (message: string) => (/[.!?]$/.test(message) ? message : `${message}.`);

/** Why a queued task failed, in the words of its error ("The following field is invalid: …"). */
function failureMessage(error: unknown): string {
  const e = error as { message?: string; stack?: string } | null;
  const firstLine = e?.message ?? e?.stack?.split("\n")[0] ?? "";
  return sentence(firstLine.replace(/^Error: /, "") || "It failed for an unknown reason");
}

/**
 * Scheduled publishes of this record that ran and failed, newest first, so the Schedule drawer can say why the
 * record didn't go live. A failed publish isn't retried; it stays listed until the person dismisses it.
 */
export async function findFailedScheduledPublishes(
  payload: Payload,
  user: ActingUser,
  collection: CollectionSlug,
  id: number | string,
): Promise<FailedScheduledPublish[] | null> {
  if (!(await editableDraft(payload, user, collection, id))) return null;
  // The person may edit this record, so the system reads its queued tasks for them.
  const { docs } = await payload.find({
    collection: "payload-jobs",
    where: {
      taskSlug: { equals: "schedulePublish" },
      hasError: { equals: true },
      "input.doc.relationTo": { equals: collection },
      "input.doc.value": { equals: String(id) },
    },
    sort: "-waitUntil",
    limit: 20,
    depth: 0,
  });
  return docs.map((job) => ({ id: job.id, waitUntil: String(job.waitUntil ?? job.createdAt), message: failureMessage(job.error) }));
}

/**
 * `GET /api/<collection>/:id/publish-check` and `GET /api/<collection>/:id/failed-scheduled-publishes`, for the
 * Schedule drawer (`src/payload/admin/PublishMenu.tsx`). Both answer 404 to anyone who can't edit the record.
 */
export function scheduledPublishEndpoints(collection: CollectionSlug): Endpoint[] {
  const respond =
    (find: (payload: Payload, user: ActingUser, collection: CollectionSlug, id: number | string) => Promise<unknown>) =>
    async (req: PayloadRequest) => {
      const raw = req.routeParams?.id;
      const idType = req.payload.collections[collection]?.customIDType ?? req.payload.db.defaultIDType;
      const id = idType === "number" ? Number(raw) : raw;
      const valid = typeof id === "number" ? Number.isInteger(id) : typeof id === "string";
      const result = req.user && valid ? await find(req.payload, req.user as ActingUser, collection, id as number | string) : null;
      return result === null ? Response.json({ error: "Not found" }, { status: 404 }) : Response.json(result);
    };
  return [
    { path: "/:id/publish-check", method: "get", handler: respond(checkPublishable) },
    { path: "/:id/failed-scheduled-publishes", method: "get", handler: respond(findFailedScheduledPublishes) },
  ];
}
