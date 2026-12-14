import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { Payload } from "payload";
import { REST_GET } from "@payloadcms/next/routes";
import config from "@payload-config";
import { getTestPayload } from "./helpers/payload";
import { createPerson, logIn } from "./helpers/people";

const SECRET = "scheduler-test-secret-0123456789";

let payload: Payload;

beforeAll(async () => {
  payload = await getTestPayload();
});

beforeEach(() => {
  process.env.CRON_SECRET = SECRET;
});

afterAll(() => {
  delete process.env.CRON_SECRET;
});

/** What the Vercel Schedule does: GET Payload's jobs endpoint, with or without the secret. */
async function callJobsEndpoint(authorization?: string, cookie?: string) {
  const headers = new Headers();
  if (authorization) headers.set("authorization", authorization);
  if (cookie) headers.set("cookie", cookie);
  const request = new Request("https://site.test/api/payload-jobs/run", { headers });
  return REST_GET(config)(request, { params: Promise.resolve({ slug: ["payload-jobs", "run"] }) });
}

/** A queued task that was due a minute ago. */
async function queueOverdueTask() {
  return payload.jobs.queue({
    task: "heartbeat",
    input: {},
    waitUntil: new Date(Date.now() - 60_000),
  });
}

async function findQueuedTask(id: number | string) {
  return payload.findByID({ collection: "payload-jobs", id, overrideAccess: true });
}

describe("the scheduler's call to the jobs endpoint", () => {
  it("runs due queued tasks when it carries the secret", async () => {
    const queued = await queueOverdueTask();

    const response = await callJobsEndpoint(`Bearer ${SECRET}`);

    expect(response.status).toBe(200);
    // Payload deletes a queued task once it completes.
    await expect(findQueuedTask(queued.id)).rejects.toThrow();
  });

  it("is refused without the secret, and runs nothing", async () => {
    const queued = await queueOverdueTask();

    const response = await callJobsEndpoint();

    expect(response.status).toBe(401);
    expect((await findQueuedTask(queued.id)).completedAt).toBeFalsy();
  });

  it("is refused to a logged-in Admin without the secret", async () => {
    // Payload's default lets any logged-in person run the queue; only the scheduler may.
    const admin = await createPerson(payload, { roles: ["admin"] });
    const token = await logIn(payload, admin);
    const queued = await queueOverdueTask();

    const response = await callJobsEndpoint(undefined, `payload-token=${token}`);

    expect(response.status).toBe(401);
    expect((await findQueuedTask(queued.id)).completedAt).toBeFalsy();
  });

  it("is refused with a wrong secret", async () => {
    expect((await callJobsEndpoint("Bearer not-the-secret")).status).toBe(401);
  });

  it("is refused for everyone when no secret is configured", async () => {
    delete process.env.CRON_SECRET;
    expect((await callJobsEndpoint("Bearer ")).status).toBe(401);
    expect((await callJobsEndpoint("Bearer undefined")).status).toBe(401);
  });
});

describe("running due queued tasks directly", () => {
  it("completes a task that was due in the past", async () => {
    const queued = await queueOverdueTask();

    await payload.jobs.run();

    await expect(findQueuedTask(queued.id)).rejects.toThrow();
  });

  it("leaves a task that isn't due yet", async () => {
    const later = await payload.jobs.queue({ task: "heartbeat", input: {}, waitUntil: new Date(Date.now() + 3_600_000) });

    await payload.jobs.run();

    expect((await findQueuedTask(later.id)).completedAt).toBeFalsy();
  });
});
