import { getPayload, type Payload } from "payload";
import config from "@payload-config";
import { migrations } from "@/payload/migrations";

/**
 * Payload on the test database, emptied and rebuilt from the migrations (so they're tested too).
 * Call in beforeAll; each test file starts from a clean database.
 */
export async function getTestPayload(): Promise<Payload> {
  const payload = await getPayload({ config });
  const db = payload.db as Payload["db"] & { dropDatabase(args: { adapter: unknown }): Promise<void> };
  await db.dropDatabase({ adapter: db });
  // Migrations passed in directly: Payload's own file loader can't read them under Vitest.
  // Generated migrations type their args more narrowly than migrate() expects.
  type Migrations = NonNullable<Parameters<typeof db.migrate>[0]>["migrations"];
  await db.migrate({ migrations: migrations as unknown as Migrations });
  return payload;
}
