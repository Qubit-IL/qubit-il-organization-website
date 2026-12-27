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
import { academia, companies, partners, startups, type Org, type Tag } from "@/content/ecosystem";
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

/** Every Company in src/content, in today's display order: Partners, then companies, then startups, then academia. */
const lists: [Org[], Pick<Company, "kind" | "partner">][] = [
  [partners, { kind: "business", partner: true }],
  [companies, { kind: "business", partner: false }],
  [startups, { kind: "business", partner: false }],
  [academia, { kind: "academia", partner: false }],
];

export async function uploadLogo(payload: Payload, req: PayloadRequest, publicDir: string, src: string, alt: string) {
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

const companyData = (org: Org, defaults: Pick<Company, "kind" | "partner">, logo: number, order: number) => ({
  name: org.name,
  logo,
  website: org.href ?? null,
  tags: (org.tags ?? []).map(tagValue),
  member: Boolean(org.member),
  startupTier: org.startup?.tier ?? null,
  leapCohort: org.startup?.tier === "leap-graduate" ? org.startup.cohort : null,
  ...defaults,
  order,
  _status: "published" as const,
});

/**
 * Adds the named Companies from src/content to a database that already has the others, for a one-time data migration.
 * One that's already there by name is left as it is, so nothing an Editor changed is overwritten.
 */
export async function addCompanies(payload: Payload, req: PayloadRequest, { publicDir, names }: { publicDir: string; names: string[] }) {
  const all = lists.flatMap(([orgs, defaults]) => orgs.map((org) => ({ org, defaults })));
  const added: string[] = [];
  for (const [order, { org, defaults }] of all.entries()) {
    if (!names.includes(org.name)) continue;
    const { totalDocs } = await payload.count({ collection: "companies", where: { name: { equals: org.name } }, req });
    if (totalDocs > 0) continue;
    const logo = await uploadLogo(payload, req, publicDir, org.logo, org.name);
    await payload.create({ collection: "companies", data: companyData(org, defaults, logo, order), req });
    added.push(org.name);
  }
  return added;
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
        const data = companyData(org, defaults, logo, order++);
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
