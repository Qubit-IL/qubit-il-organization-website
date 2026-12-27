/**
 * Seeds Payload from src/content. Rerunnable. Run with `npm run seed`
 * (against whichever DATABASE_URL and BLOB_READ_WRITE_TOKEN are in the environment).
 * With `if-empty` (used by `npm run build`; `payload run` drops `--flags`) each content type is seeded only while it's empty.
 */
import path from "path";
import { getPayload } from "payload";
import config from "@payload-config";
import { seedTeamMembers } from "./team-members";
import { seedEvents } from "./events";
import { seedCompanies } from "./companies";
import { seedJobs } from "./jobs";

// On Vercel, photos and logos must go to the Blob store: the build machine's disk is thrown away.
if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
  throw new Error("BLOB_READ_WRITE_TOKEN is missing: refusing to seed photos onto the build machine's disk.");
}

const payload = await getPayload({ config });
const options = { publicDir: path.resolve(process.cwd(), "public"), onlyIfEmpty: process.argv.includes("if-empty") };
const report = (name: string, result: { created: number; updated: number; skipped: boolean }) =>
  payload.logger.info(
    result.skipped ? `${name}: already present, seed skipped` : `${name}: ${result.created} created, ${result.updated} updated`,
  );
report("Team Members", await seedTeamMembers(payload, options));
report("Events", await seedEvents(payload, options));
report("Companies", await seedCompanies(payload, options));
// After Companies: each Job belongs to one.
report("Jobs", await seedJobs(payload, options));
await payload.destroy();
process.exit(0);
