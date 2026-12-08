import path from "path";
import { fileURLToPath } from "url";
import { APIError, type CollectionConfig } from "payload";
import { revalidateOnChange } from "../hooks/revalidate";
import { TEAM_MEMBERS_TAG } from "./TeamMembers";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 2560;

/** Site images, stored in the public Blob store. SVG (staff only) arrives with the Permissions ticket. */
export const Media: CollectionConfig = {
  slug: "media",
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [{ name: "alt", type: "text", admin: { description: "Describe the image for screen readers. Optional." } }],
  upload: {
    // Used only when there's no Blob token (tests, local runs without Blob).
    staticDir: path.resolve(dirname, "../../../.media"),
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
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
    ...revalidateOnChange(TEAM_MEMBERS_TAG),
    beforeChange: [
      ({ data, req }) => {
        // The size as uploaded, before any shrinking. Client uploads to Blob skip the server's request limit,
        // so the 10 MB cap is checked here for every path.
        const size = req.file?.size ?? data.filesize;
        if (typeof size === "number" && size > MAX_IMAGE_BYTES) {
          throw new APIError("Images must be 10 MB or smaller.", 400, null, true);
        }
        return data;
      },
    ],
  },
};
