import { inject, vi } from "vitest";
import { fakeResendFetch } from "./mail";

process.env.DATABASE_URL = inject("databaseUrl");
process.env.PAYLOAD_SECRET = "test-secret";
// Uploads go to local disk in tests, never to the Blob store.
delete process.env.BLOB_READ_WRITE_TOKEN;
// Email goes through the real Resend adapter; its call to Resend's API is answered by the tests (see mail.ts).
process.env.RESEND_API_KEY = "re_test";
process.env.NEXT_PUBLIC_SERVER_URL = "https://site.test";
vi.stubGlobal("fetch", fakeResendFetch);

// Page revalidation only works inside a Next.js request; outside one it's a no-op here.
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), cacheTag: vi.fn(), cacheLife: vi.fn() }));
// Cookies and headers exist only inside a Next.js request; the tests keep a jar of their own.
vi.mock("next/headers", async () => {
  const { cookieJar } = await import("./cookies");
  return { cookies: async () => cookieJar, headers: async () => new Headers() };
});
