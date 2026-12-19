import { cacheLife, cacheTag } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import { TEAM_MEMBERS_TAG } from "../collections/TeamMembers";
import { findPublishedTeam } from "./team-members";
import { EVENTS_TAG } from "../collections/Events";
import { findPublishedEvents } from "./events";
import { COMPANIES_TAG } from "../collections/Companies";
import { findPublishedDirectory } from "./companies";

/** Public reads, cached until a save or delete in /admin marks their tag stale. */

export async function getTeam() {
  "use cache";
  cacheTag(TEAM_MEMBERS_TAG);
  return findPublishedTeam(await getPayload({ config }));
}

/** The ecosystem directory's logo grids, for the ecosystem and About pages. */
export async function getDirectory() {
  "use cache";
  cacheTag(COMPANIES_TAG);
  return findPublishedDirectory(await getPayload({ config }));
}

/**
 * Every published Event. Refreshed on every save, and at least hourly, so an Event moves from upcoming to
 * past within an hour of its day ending, with no save.
 */
export async function getEvents() {
  "use cache";
  cacheLife("hours");
  cacheTag(EVENTS_TAG);
  return findPublishedEvents(await getPayload({ config }));
}

/** One published Event by its web address, or undefined. */
export async function getEvent(slug: string) {
  return (await getEvents()).find((e) => e.slug === slug);
}
