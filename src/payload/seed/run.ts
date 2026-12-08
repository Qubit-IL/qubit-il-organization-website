/**
 * Seeds Payload from src/content. Rerunnable. Run with `npm run seed`
 * (against whichever DATABASE_URL and BLOB_READ_WRITE_TOKEN are in the environment).
 * With `if-empty` (used by `npm run build`; `payload run` drops `--flags`) it does nothing once Team Members exist.
 */
import path from "path";
import { getPayload } from "payload";
import config from "@payload-config";
import { seedTeamMembers } from "./team-members";

// On Vercel, photos must go to the Blob store: the build machine's disk is thrown away.
if (process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
  throw new Error("BLOB_READ_WRITE_TOKEN is missing: refusing to seed photos onto the build machine's disk.");
}

const payload = await getPayload({ config });
const result = await seedTeamMembers(payload, {
  publicDir: path.resolve(process.cwd(), "public"),
  onlyIfEmpty: process.argv.includes("if-empty"),
});
payload.logger.info(
  result.skipped
    ? "Team Members: already present, seed skipped"
    : `Team Members: ${result.created} created, ${result.updated} updated`,
);
await payload.destroy();
process.exit(0);
