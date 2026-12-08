import { cacheTag } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { TEAM_MEMBERS_TAG } from "../collections/TeamMembers";
import { findPublishedTeam } from "./team-members";

/** Public reads, cached until a save or delete in /admin marks their tag stale. */

export async function getTeam() {
  "use cache";
  cacheTag(TEAM_MEMBERS_TAG);
  return findPublishedTeam(await getPayload({ config }));
}
