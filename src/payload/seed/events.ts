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
import { events, type Block, type EventItem } from "@/content/events";
import type { Event } from "@/payload-types";
import { SKIP_REVALIDATE } from "../hooks/revalidate";

const mimeTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

async function uploadImage(payload: Payload, req: PayloadRequest, publicDir: string, src: string, alt: string) {
  const data = await readFile(path.join(publicDir, src));
  const mimetype = mimeTypes[path.extname(src).toLowerCase()];
  if (!mimetype) throw new Error(`Unsupported image type: ${src}`);
  const created = await payload.create({
    collection: "media",
    data: { alt },
    file: { data, name: path.basename(src), mimetype, size: data.length },
    req,
  });
  return created.id;
}

/** A calendar day from src/content, stored at noon UTC so it falls on the same day in Israel. */
const day = (iso: string | undefined) => (iso ? `${iso}T12:00:00.000Z` : null);

const text = (value: string) => ({ type: "text", text: value, format: 0, detail: 0, mode: "normal", style: "", version: 1 });
const element = { direction: "ltr" as const, format: "" as const, indent: 0, version: 1 };

/** The About blocks of src/content as Payload's rich-text (Lexical) document. */
export function aboutToRichText(blocks: Block[]): NonNullable<Event["about"]> {
  const children = blocks.map((block) => {
    if (typeof block === "string") return { ...element, type: "paragraph", textFormat: 0, textStyle: "", children: [text(block)] };
    if ("heading" in block) return { ...element, type: "heading", tag: "h3", children: [text(block.heading)] };
    return {
      ...element,
      type: "list",
      listType: "bullet",
      tag: "ul",
      start: 1,
      children: block.list.map((item, i) => ({ ...element, type: "listitem", value: i + 1, children: [text(item)] })),
    };
  });
  return { root: { ...element, type: "root", children } } as NonNullable<Event["about"]>;
}

function eventData(e: EventItem) {
  return {
    title: e.title,
    subtitle: e.subtitle ?? null,
    slug: e.slug,
    dateToBeAnnounced: !e.date,
    date: day(e.date),
    end: day(e.end),
    time: e.time ?? null,
    place: e.place,
    address: e.address ?? null,
    summary: e.body ?? null,
    about: e.about ? aboutToRichText(e.about) : null,
    links: e.links?.map(({ label, href }) => ({ label, href })) ?? [],
    kind: (e.kind ?? null) as Event["kind"],
    role: (e.role ?? null) as Event["role"],
    organizer: e.organizer ?? null,
    registrationLink: e.register ?? null,
    registrationNote: e.registerNote ?? null,
    registrationCode: e.registrationCode ?? null,
    invitationOnly: Boolean(e.invite),
    legacyId: e.legacyId ?? null,
    _status: "published" as const,
  };
}

/**
 * Copies the Events from src/content into Payload, published, with their main images and galleries.
 *
 * Keyed by slug: rerunning updates each Event in place, keeps its images, and creates no duplicates.
 * A full run overwrites the text fields with src/content, so `npm run seed` by hand undoes those edits
 * made in /admin; `onlyIfEmpty` (used at build) never touches existing data.
 *
 * Runs in one database transaction, so a run that fails partway saves nothing.
 * (Images already uploaded to Blob by a failed run stay there, unused.)
 */
export async function seedEvents(payload: Payload, { publicDir, onlyIfEmpty = false }: { publicDir: string; onlyIfEmpty?: boolean }) {
  if (onlyIfEmpty) {
    const { totalDocs } = await payload.count({ collection: "events" });
    if (totalDocs > 0) return { created: 0, updated: 0, skipped: true };
  }

  const req = await createLocalReq({ context: SKIP_REVALIDATE }, payload);
  await initTransaction(req);
  try {
    let created = 0;
    let updated = 0;
    for (const e of events) {
      const existing = await payload.find({
        collection: "events",
        where: { slug: { equals: e.slug } },
        limit: 1,
        depth: 0,
        draft: true,
        req,
      });
      const current = existing.docs[0];
      // A rerun keeps the images already attached rather than uploading them again.
      const image = (current?.image as number | undefined) ?? (await uploadImage(payload, req, publicDir, e.image.src, e.title));
      let gallery: { image: number | NonNullable<Event["gallery"]>[number]["image"]; caption?: string | null }[];
      if (current?.gallery?.length) {
        gallery = current.gallery.map(({ image, caption }) => ({ image, caption }));
      } else {
        // One at a time: every upload shares the seed's single database transaction.
        gallery = [];
        for (const [i, src] of (e.gallery ?? []).entries()) {
          gallery.push({ image: await uploadImage(payload, req, publicDir, src, `${e.title}, photo ${i + 1}`) });
        }
      }
      const data = { ...eventData(e), image, gallery };
      if (current) {
        await payload.update({ collection: "events", id: current.id, data, req });
        updated++;
      } else {
        await payload.create({ collection: "events", data, req });
        created++;
      }
    }
    await commitTransaction(req);
    return { created, updated, skipped: false };
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}
