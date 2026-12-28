import { stat } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { APIError, type CollectionConfig } from "payload";
import { allow, hiddenUnless } from "../access/collection-access";
import { can, type Person } from "../access/can";
import { auditDelete } from "../hooks/audit";
import { revalidateOnChange } from "../hooks/revalidate";
import { TEAM_MEMBERS_TAG } from "./TeamMembers";
import { EVENTS_TAG } from "./Events";
import { COMPANIES_TAG } from "./Companies";
import { MAX_IMAGE_BYTES, MAX_IMAGE_WIDTH, PHOTO_TYPES } from "../media-limits";

const dirname = path.dirname(fileURLToPath(import.meta.url));


const revalidate = revalidateOnChange(TEAM_MEMBERS_TAG, EVENTS_TAG, COMPANIES_TAG);

/**
 * Whether a file is an SVG, by its type or its content. Payload already replaces a declared type with the
 * one it detects from the content; reading the content here as well keeps that from being the only guard.
 */
function isSvg(file: { mimetype?: string; data?: Buffer }) {
  if (file.mimetype === "image/svg+xml") return true;
  return Boolean(file.data && /<svg[\s>]/i.test(file.data.subarray(0, 4096).toString("utf8")));
}

/** Whether the person edits some Companies but not all: a Company Rep, who uploads logos for them. */
const editsLinkedCompanies = (user: unknown) => typeof can(user as Person | null, "companies.update") === "object";

/**
 * Site images, stored in the public Blob store. SVG can carry scripts, so only people with the
 * "upload SVG" Permission (the Admin and Editors) may upload one.
 */
export const Media: CollectionConfig = {
  slug: "media",
  admin: { hidden: hiddenUnless("media.create") },
  access: {
    // Site images are public.
    read: () => true,
    create: ({ req }) => can(req.user as Person | null, "media.create") || editsLinkedCompanies(req.user),
    update: allow("media.update"),
    delete: allow("media.delete"),
  },
  fields: [{ name: "alt", type: "text", admin: { description: "Describe the image for screen readers. Optional." } }],
  upload: {
    // Used only when there's no Blob token (tests, local runs without Blob).
    staticDir: path.resolve(dirname, "../../../.media"),
    mimeTypes: [...Object.keys(PHOTO_TYPES), "image/svg+xml"],
    // The original is kept at most 2560 px wide.
    resizeOptions: { width: MAX_IMAGE_WIDTH, withoutEnlargement: true },
    // Web-sized copies. Only sizes smaller than the original are made.
    imageSizes: [
      { name: "thumbnail", width: 400 },
      { name: "card", width: 800 },
      { name: "large", width: 1600 },
    ],
    adminThumbnail: "thumbnail",
  },
  hooks: {
    // Pages that show images refresh when one is replaced, re-described or deleted.
    // Add each new content type's tag here as it starts using Media.
    afterChange: revalidate.afterChange,
    afterDelete: [auditDelete("filename"), ...revalidate.afterDelete],
    beforeChange: [
      async ({ data, req }) => {
        // Only when a new file arrives: editing an existing SVG's alt text isn't an upload.
        // Checked for every person; system tasks (seeds, the import) run without one and may upload SVG logos.
        // Visitors never reach this, because they can't create images at all.
        if (req.file && isSvg(req.file) && req.user && can(req.user as Person, "media.uploadSvg") !== true) {
          throw new APIError("SVG images can only be uploaded by the Admin and Editors.", 403, null, true);
        }
        // The size as uploaded, before any shrinking. Client uploads to Blob skip the server's request limit,
        // so the 10 MB cap is checked here for every path.
        // A browser upload to Blob declares its own size; the file Payload fetched back from Blob says the truth.
        const size = req.file?.tempFilePath ? (await stat(req.file.tempFilePath)).size : (req.file?.size ?? data.filesize);
        if (typeof size === "number" && size > MAX_IMAGE_BYTES) {
          throw new APIError("Images must be 10 MB or smaller.", 400, null, true);
        }
        return data;
      },
    ],
  },
};
