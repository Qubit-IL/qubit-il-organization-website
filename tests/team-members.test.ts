import path from "node:path";
import { cp, mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import { beforeAll, describe, expect, it } from "vitest";
import type { Payload } from "payload";
import { board, leadership, team } from "@/content/about";
import { seedTeamMembers } from "@/payload/seed/team-members";
import { findPublishedTeam } from "@/payload/queries/team-members";
import { getTestPayload } from "./helpers/payload";

const publicDir = path.resolve(process.cwd(), "public");
const people = { leadership, board, team };

let payload: Payload;

beforeAll(async () => {
  payload = await getTestPayload();
});

describe("Team Members seed", () => {
  it("saves nothing when it fails partway, so the next build seeds from scratch", async () => {
    // Only the leadership photos exist, so the run fails at the first board member.
    const partial = await mkdtemp(path.join(os.tmpdir(), "seed-"));
    for (const p of leadership) await cp(path.join(publicDir, p.photo), path.join(partial, p.photo), { recursive: true });
    await expect(seedTeamMembers(payload, { publicDir: partial, onlyIfEmpty: true })).rejects.toThrow();
    await rm(partial, { recursive: true });

    expect((await payload.count({ collection: "team-members" })).totalDocs).toBe(0);
  });

  it("copies every person from src/content, published, and a rerun makes no duplicates", async () => {
    const first = await seedTeamMembers(payload, { publicDir });
    expect(first).toEqual({ created: 24, updated: 0, skipped: false });

    const second = await seedTeamMembers(payload, { publicDir });
    expect(second).toEqual({ created: 0, updated: 24, skipped: false });

    const members = await payload.count({ collection: "team-members" });
    const media = await payload.count({ collection: "media" });
    expect(members.totalDocs).toBe(24);
    expect(media.totalDocs).toBe(24);
  });

  it("gives the About page the same people, titles, links and order as before", async () => {
    const shown = await findPublishedTeam(payload);
    for (const group of ["leadership", "board", "team"] as const) {
      expect(shown[group].map(({ name, title, linkedin }) => ({ name, title, linkedin }))).toEqual(
        people[group].map((p) => ({ name: p.name, title: p.role, linkedin: p.linkedin })),
      );
      for (const card of shown[group]) expect(card.photo.url).toMatch(/\.jpg$/);
    }
  });
});

describe("Team Members seed at build time", () => {
  it("leaves existing Team Members and their edits alone", async () => {
    const { docs } = await payload.find({ collection: "team-members", where: { name: { equals: "Shai Lev" } } });
    await payload.update({ collection: "team-members", id: docs[0].id, data: { title: "Edited in /admin" } });

    const result = await seedTeamMembers(payload, { publicDir, onlyIfEmpty: true });
    expect(result.skipped).toBe(true);
    const after = await payload.findByID({ collection: "team-members", id: docs[0].id });
    expect(after.title).toBe("Edited in /admin");
    await payload.update({ collection: "team-members", id: docs[0].id, data: { title: "Founder & Board Member" } });
  });
});

describe("Team Members on the About page", () => {
  it("shows a published change and hides a draft", async () => {
    const { docs } = await payload.find({ collection: "team-members", where: { name: { equals: "Dror Pezo" } } });
    const dror = docs[0];

    await payload.update({ collection: "team-members", id: dror.id, data: { title: "Programs lead" } });
    let shown = await findPublishedTeam(payload);
    expect(shown.team.find((c) => c.name === "Dror Pezo")?.title).toBe("Programs lead");

    await payload.create({
      collection: "team-members",
      data: { name: "Not Yet Announced", group: "team", order: 99, photo: dror.photo, _status: "draft" },
      draft: true,
    });
    shown = await findPublishedTeam(payload);
    expect(shown.team.map((c) => c.name)).not.toContain("Not Yet Announced");
  });

  it("leaves out a member whose photo was deleted instead of failing", async () => {
    const { docs } = await payload.find({ collection: "team-members", where: { name: { equals: "Roy Lehana" } }, depth: 0 });
    await payload.delete({ collection: "media", id: docs[0].photo as number });

    const shown = await findPublishedTeam(payload);
    expect(shown.team.map((c) => c.name)).not.toContain("Roy Lehana");
    expect(shown.team).toHaveLength(team.length - 1);
  });

  it("lets a Visitor read only published Team Members and change nothing", async () => {
    const asVisitor = { overrideAccess: false } as const;
    const visible = await payload.find({ collection: "team-members", limit: 0, ...asVisitor });
    expect(visible.docs.map((d) => d.name)).not.toContain("Not Yet Announced");

    const someone = visible.docs[0];
    await expect(
      payload.create({
        collection: "team-members",
        data: { name: "Intruder", group: "team", order: 0, photo: someone.photo },
        ...asVisitor,
      }),
    ).rejects.toThrow();
    await expect(payload.delete({ collection: "team-members", id: someone.id, ...asVisitor })).rejects.toThrow();
  });
});
