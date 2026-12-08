import type { Payload } from "payload";
import type { Media, TeamMember } from "@/payload-types";

export type TeamCard = {
  name: string;
  /** Shown under the name. Omitted for team members listed without a title. */
  title?: string;
  photo: { url: string; alt: string };
  linkedin?: string;
};

export type Team = Record<TeamMember["group"], TeamCard[]>;

/** Null when the member's photo is gone (its Media was deleted), so the card is left out rather than crash the page. */
function toCard(member: TeamMember): TeamCard | null {
  const photo = member.photo as Media | null;
  if (!photo?.url) return null;
  return {
    name: member.name,
    title: member.title || undefined,
    photo: { url: photo.url ?? "", alt: photo.alt ?? "" },
    linkedin: member.linkedin || undefined,
  };
}

/**
 * Published Team Members by group, each group in display order.
 * A public read of published records, so it skips access checks.
 */
export async function findPublishedTeam(payload: Payload): Promise<Team> {
  const { docs } = await payload.find({
    collection: "team-members",
    where: { _status: { equals: "published" } },
    sort: ["order", "name"],
    depth: 1,
    limit: 0,
    pagination: false,
  });
  const team: Team = { leadership: [], board: [], team: [] };
  for (const member of docs) {
    const card = toCard(member);
    if (card) team[member.group].push(card);
  }
  return team;
}
