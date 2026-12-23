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
import { academia, companies, partners, type Org, type Tag } from "@/content/ecosystem";
import type { Company } from "@/payload-types";
import { SKIP_REVALIDATE } from "../hooks/revalidate";

const mimeTypes: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

/** src/content's tag ("error mitigation") as the collection's tag value ("error-mitigation"). */
const tagValue = (tag: Tag) => tag.replaceAll(" ", "-") as NonNullable<Company["tags"]>[number];

/** Every Company in src/content, in today's display order: Partners, then companies, then academia. */
const lists: [Org[], Pick<Company, "kind" | "partner">][] = [
  [partners, { kind: "business", partner: true }],
  [companies, { kind: "business", partner: false }],
  [academia, { kind: "academia", partner: false }],
];

async function uploadLogo(payload: Payload, req: PayloadRequest, publicDir: string, src: string, alt: string) {
  const data = await readFile(path.join(publicDir, src));
  const mimetype = mimeTypes[path.extname(src).toLowerCase()];
  if (!mimetype) throw new Error(`Unsupported logo type: ${src}`);
  const created = await payload.create({
    collection: "media",
    data: { alt },
    file: { data, name: path.basename(src), mimetype, size: data.length },
    req,
  });
  return created.id;
}

/**
 * Copies the ecosystem directory's Companies from src/content, published, in their current order.
 *
 * Keyed by name: rerunning updates each one in place, keeps its logo, and creates no duplicates.
 * A full run overwrites the other fields with src/content; `onlyIfEmpty` (used at build) never touches existing data.
 * Runs in one transaction, so a failed run saves nothing. Runs outside Next.js, so it skips page revalidation.
 */
export async function seedCompanies(
  payload: Payload,
  { publicDir, onlyIfEmpty = false }: { publicDir: string; onlyIfEmpty?: boolean },
) {
  if (onlyIfEmpty) {
    const { totalDocs } = await payload.count({ collection: "companies" });
    if (totalDocs > 0) return { created: 0, updated: 0, skipped: true };
  }

  const req = await createLocalReq({ context: SKIP_REVALIDATE }, payload);
  await initTransaction(req);
  try {
    let created = 0;
    let updated = 0;
    let order = 0;
    for (const [orgs, defaults] of lists) {
      for (const org of orgs) {
        const existing = await payload.find({
          collection: "companies",
          where: { name: { equals: org.name } },
          limit: 1,
          depth: 0,
          draft: true,
          req,
        });
        const current = existing.docs[0];
        const logo = (current?.logo as number | undefined) ?? (await uploadLogo(payload, req, publicDir, org.logo, org.name));
        const data = {
          name: org.name,
          logo,
          website: org.href ?? null,
          tags: (org.tags ?? []).map(tagValue),
          member: Boolean(org.member),
          ...defaults,
          order: order++,
          _status: "published" as const,
        };
        if (current) {
          await payload.update({ collection: "companies", id: current.id, data, req });
          updated++;
        } else {
          await payload.create({ collection: "companies", data, req });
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
