import path from "path";
import { readFile } from "fs/promises";
import {
  commitTransaction,
  createLocalReq,
  initTransaction,
  killTransaction,
  type Payload,
  type PayloadRequest,
} from "payload";
import { board, leadership, team, type Person } from "@/content/about";
import type { TeamMember } from "@/payload-types";
import { SKIP_REVALIDATE } from "../hooks/revalidate";

const groups: [TeamMember["group"], Person[]][] = [
  ["leadership", leadership],
  ["board", board],
  ["team", team],
];

const mimeTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

async function uploadPhoto(payload: Payload, req: PayloadRequest, publicDir: string, photo: string, alt: string) {
  const data = await readFile(path.join(publicDir, photo));
  const mimetype = mimeTypes[path.extname(photo).toLowerCase()];
  if (!mimetype) throw new Error(`Unsupported photo type: ${photo}`);
  const created = await payload.create({
    collection: "media",
    data: { alt },
    file: { data, name: path.basename(photo), mimetype, size: data.length },
    req,
  });
  return created.id;
}

/**
 * Copies the About page's people from src/content into Team Members, published, in their current order.
 *
 * Keyed by name: rerunning updates each one in place, keeps its photo, and creates no duplicates.
 * A full run overwrites title, link, group and order with src/content, so `npm run seed` by hand
 * undoes those edits made in /admin; `onlyIfEmpty` (used at build) never touches existing data.
 *
 * Runs in one database transaction, so a run that fails partway saves nothing and the next build
 * seeds from scratch. (Photos already uploaded to Blob by a failed run stay there, unused.)
 * Runs outside Next.js, so it skips page revalidation (seeded pages are built fresh).
 */
export async function seedTeamMembers(
  payload: Payload,
  { publicDir, onlyIfEmpty = false }: { publicDir: string; onlyIfEmpty?: boolean },
) {
  if (onlyIfEmpty) {
    const { totalDocs } = await payload.count({ collection: "team-members" });
    if (totalDocs > 0) return { created: 0, updated: 0, skipped: true };
  }

  const req = await createLocalReq({ context: SKIP_REVALIDATE }, payload);
  await initTransaction(req);
  try {
    let created = 0;
    let updated = 0;
    for (const [group, people] of groups) {
      for (const [order, person] of people.entries()) {
        const existing = await payload.find({
          collection: "team-members",
          where: { name: { equals: person.name } },
          limit: 1,
          depth: 0,
          draft: true,
          req,
        });
        const current = existing.docs[0];
        // A rerun keeps the photo already attached rather than uploading it again.
        const photo =
          (current?.photo as number | undefined) ?? (await uploadPhoto(payload, req, publicDir, person.photo, person.name));
        const data = {
          name: person.name,
          title: person.role ?? null,
          linkedin: person.linkedin ?? null,
          photo,
          group,
          order,
          _status: "published" as const,
        };
        if (current) {
          await payload.update({ collection: "team-members", id: current.id, data, req });
          updated++;
        } else {
          await payload.create({ collection: "team-members", data, req });
          created++;
        }
      }
    }
    await commitTransaction(req);
    return { created, updated, skipped: false };
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}
