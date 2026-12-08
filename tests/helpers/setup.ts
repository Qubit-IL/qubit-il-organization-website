import { inject, vi } from "vitest";

process.env.DATABASE_URL = inject("databaseUrl");
process.env.PAYLOAD_SECRET = "test-secret";
// Uploads go to local disk in tests, never to the Blob store.
delete process.env.BLOB_READ_WRITE_TOKEN;

// Page revalidation only works inside a Next.js request; outside one it's a no-op here.
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), cacheTag: vi.fn() }));
