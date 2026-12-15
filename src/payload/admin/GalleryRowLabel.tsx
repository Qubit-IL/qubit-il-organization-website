"use client";

import { useEffect, useState } from "react";
import { useConfig, useRowLabel } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";

type Image = { id: number; thumbnailURL?: string | null; url?: string | null; filename?: string | null };
type Row = { image?: number | Image | null; caption?: string | null };

/** Thumbnails already looked up, shared by every row so a reorder doesn't fetch them again. */
const seen = new Map<number, Promise<Image | null>>();

/**
 * A gallery row's label, so a collapsed list of 60 photos can be read and dragged: the thumbnail,
 * "Photo 3", and the caption or the file's name.
 */
export function GalleryRowLabel() {
  const { data, rowNumber } = useRowLabel<Row>();
  const { config } = useConfig();
  const populated = typeof data?.image === "object" ? (data.image ?? null) : null;
  const id = populated ? populated.id : data?.image;
  const [fetched, setFetched] = useState<Image | null>(null);
  const image = populated?.thumbnailURL ? populated : fetched?.id === id ? fetched : null;
  const needed = typeof id === "number" && !populated?.thumbnailURL;

  useEffect(() => {
    if (!needed || typeof id !== "number") return;
    let live = true;
    if (!seen.has(id)) {
      const url = formatAdminURL({ apiRoute: config.routes.api, serverURL: config.serverURL, path: `/media/${id}?depth=0` });
      const lookup = fetch(url, { credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null)
        .then((found: Image | null) => {
          // A failed lookup isn't kept, so the next render tries again.
          if (!found) seen.delete(id);
          return found;
        });
      seen.set(id, lookup);
    }
    void seen.get(id)!.then((found) => live && setFetched(found));
    return () => {
      live = false;
    };
  }, [id, needed, config.routes.api, config.serverURL]);

  const thumb = image?.thumbnailURL ?? image?.url;
  const words = data?.caption?.trim() || image?.filename;

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10, minWidth: 0 }}>
      {thumb ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" width={48} height={32} style={{ objectFit: "cover", borderRadius: 3, flex: "none" }} />
      ) : (
        <span style={{ width: 48, height: 32, borderRadius: 3, background: "var(--theme-elevation-100)", flex: "none" }} />
      )}
      <span>Photo {(rowNumber ?? 0) + 1}</span>
      {words && (
        <span style={{ color: "var(--theme-elevation-500)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {data?.caption?.trim() ? words : `(${words})`}
        </span>
      )}
    </span>
  );
}
