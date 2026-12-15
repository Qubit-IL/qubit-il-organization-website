"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useConfig, useForm, useUploadHandlers } from "@payloadcms/ui";
import { formatAdminURL } from "payload/shared";
import { upload as uploadToBlob } from "@vercel/blob/client";
import { PHOTO_TYPES, whyRefused } from "../media-limits";

/** Photos uploading at once. More only makes each one slower. */
const AT_ONCE = 3;

/**
 * The Blob plugin's route for browser uploads (`@payloadcms/storage-vercel-blob`, `serverHandlerPath`).
 * This drop zone does what the plugin's own handler does, with progress for each file added.
 */
const BLOB_ROUTE = "/vercel-blob-client-upload-route";

type Item = {
  key: string;
  name: string;
  state: "waiting" | "uploading" | "processing" | "done" | "refused" | "failed";
  progress: number;
  message?: string;
};

type Props = { path: string; schemaPath: string; readOnly?: boolean };

/**
 * Above the Event's gallery: drop many photos at once. Each goes from the browser straight to Blob with
 * its own progress bar, becomes a Media image, and is added as a gallery row in the order dropped.
 * Refused files are listed with the reason. Reordering and captions are the rows' own.
 */
export function GalleryUpload({ path, readOnly }: Props) {
  const { config } = useConfig();
  const { dispatchFields, setModified } = useForm();
  // The Blob plugin registers a handler when browser uploads to Blob are on; without one (local work), files go to Payload.
  const toBlob = Boolean(useUploadHandlers().getUploadHandler({ collectionSlug: "media" }));
  const [items, setItems] = useState<Item[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const batch = useRef(0);
  // Every photo dropped, in drop order across all drops: its image id once made, null if it wasn't.
  const slots = useRef<{ id?: number | null }[]>([]);

  const update = (key: string, change: Partial<Item>) =>
    setItems((all) => all.map((item) => (item.key === key ? { ...item, ...change } : item)));

  const take = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      const b = ++batch.current;
      const queued = files.map((file, i) => {
        const reason = whyRefused(file);
        const item: Item = { key: `${b}-${i}`, name: file.name, state: reason ? "refused" : "waiting", progress: 0, message: reason ?? undefined };
        return { file, item };
      });
      setItems((all) => [...all, ...queued.map((q) => q.item)]);

      // Rows go in in the order dropped, across drops: a finished photo waits for every one dropped before it.
      const mine: { id?: number | null }[] = queued.map((q) => ({ id: q.item.state === "refused" ? null : undefined }));
      slots.current.push(...mine);
      const flush = () => {
        while (slots.current.length && slots.current[0].id !== undefined) {
          const { id } = slots.current.shift()!;
          if (id == null) continue;
          // No row index: the reducer appends after the rows already in the form, including ones added a moment ago.
          dispatchFields({
            type: "ADD_ROW",
            path,
            subFieldState: {
              image: { initialValue: id, value: id, valid: true },
              caption: { initialValue: "", value: "", valid: true },
            },
          });
          setModified(true);
        }
      };
      flush();

      const api = { apiRoute: config.routes.api, serverURL: config.serverURL };
      const work = queued.filter((q) => q.item.state === "waiting").map((q) => ({ ...q, index: queued.indexOf(q) }));
      const run = async () => {
        for (let job = work.shift(); job; job = work.shift()) {
          const { file, item, index } = job;
          update(item.key, { state: "uploading" });
          try {
            mine[index].id = await createImage(file, api, toBlob, (progress) => update(item.key, { progress }), () =>
              update(item.key, { state: "processing", progress: 100 }),
            );
            update(item.key, { state: "done", progress: 100 });
          } catch (error) {
            mine[index].id = null;
            update(item.key, { state: "failed", message: `${file.name} didn't upload: ${(error as Error).message}` });
          }
          flush();
        }
      };
      await Promise.all(Array.from({ length: AT_ONCE }, run));
    },
    [dispatchFields, setModified, config.routes.api, config.serverURL, path, toBlob],
  );

  const active = items.filter((i) => i.state === "waiting" || i.state === "uploading" || i.state === "processing");

  // Leaving now would drop the photos still uploading. Autosave keeps the rows already added.
  const uploading = active.length > 0;
  useEffect(() => {
    if (!uploading) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [uploading]);

  if (readOnly) return null;
  const done = items.filter((i) => i.state === "done").length;
  const problems = items.filter((i) => i.state === "refused" || i.state === "failed");

  return (
    <div style={{ marginBottom: "var(--base)" }}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setOver(false);
          void take(Array.from(e.dataTransfer.files));
        }}
        style={{
          border: `2px dashed ${over ? "var(--theme-success-500)" : "var(--theme-elevation-250)"}`,
          background: over ? "var(--theme-elevation-50)" : "transparent",
          borderRadius: "var(--style-radius-m)",
          padding: "calc(var(--base) * 1.25)",
          textAlign: "center",
          cursor: "pointer",
        }}
      >
        <strong>Drop photos here</strong>, or click to choose them. Many at once is fine.
        <div style={{ color: "var(--theme-elevation-500)", fontSize: "0.85em", marginTop: 4 }}>
          {Object.values(PHOTO_TYPES).join(", ")} up to 10 MB each. They&apos;re added in the order dropped: drag a row to move it.
        </div>
        <input
          ref={input}
          type="file"
          multiple
          accept={Object.keys(PHOTO_TYPES).join(",")}
          hidden
          onChange={(e) => {
            void take(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
      </div>

      {items.length > 0 && (
        <div style={{ marginTop: "calc(var(--base) / 2)", fontSize: "0.9em" }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <span>
              {active.length ? `Uploading ${active.length}, keep this page open · ` : ""}
              {done} added{problems.length ? ` · ${problems.length} not added` : ""}
            </span>
            {!active.length && (
              <button type="button" className="btn btn--style-subtle btn--size-small" style={{ margin: 0 }} onClick={() => setItems([])}>
                Clear this list
              </button>
            )}
          </div>
          {active.map((item) => (
            <div key={item.key} style={{ marginTop: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.name}</span>
                <span style={{ color: "var(--theme-elevation-500)" }}>
                  {item.state === "waiting" ? "Waiting" : item.state === "processing" ? "Making web sizes" : `${Math.round(item.progress)}%`}
                </span>
              </div>
              <div style={{ height: 4, background: "var(--theme-elevation-100)", borderRadius: 2, marginTop: 2 }}>
                <div style={{ height: 4, width: `${item.progress}%`, background: "var(--theme-success-500)", borderRadius: 2, transition: "width .2s" }} />
              </div>
            </div>
          ))}
          {problems.map((item) => (
            <p key={item.key} role="alert" style={{ margin: "6px 0 0", color: "var(--theme-error-500)" }}>
              {item.message}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Uploads one photo and makes it a Media image, as Payload's own upload form does: to Blob first when
 * browser uploads are on, then a small request to Payload, which checks it and makes the web sizes.
 */
async function createImage(
  file: File,
  api: { apiRoute: string; serverURL: string },
  toBlob: boolean,
  onProgress: (percent: number) => void,
  onProcessing: () => void,
): Promise<number> {
  const form = new FormData();
  form.append("_payload", "{}");

  if (toBlob) {
    const route = formatAdminURL({ ...api, path: BLOB_ROUTE });
    const issued = await fetch(`${route}?issue-client-upload=1`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collectionSlug: "media", filename: file.name, mimeType: file.type }),
    });
    if (!issued.ok) throw new Error("the upload couldn't start");
    const { clientUploadContext, filename, pathname } = await issued.json();
    await uploadToBlob(pathname, file, {
      access: "public",
      contentType: file.type,
      handleUploadUrl: route,
      clientPayload: JSON.stringify({ collectionSlug: "media", mimeType: file.type, signedReceipt: clientUploadContext.signedReceipt }),
      multipart: file.size > 5 * 1024 * 1024,
      onUploadProgress: ({ percentage }) => onProgress(percentage),
    });
    form.append(
      "file",
      JSON.stringify({
        clientUploadContext: { prefix: clientUploadContext.prefix, signedReceipt: clientUploadContext.signedReceipt },
        collectionSlug: "media",
        filename,
        mimeType: file.type,
        size: file.size,
      }),
    );
    onProcessing();
    return send(formatAdminURL({ ...api, path: "/media" }), form);
  }

  form.append("file", file);
  return send(formatAdminURL({ ...api, path: "/media" }), form, onProgress, onProcessing);
}

/** Posts the form to Payload, with upload progress when it carries the file itself. Resolves to the new image's id. */
function send(url: string, form: FormData, onProgress?: (percent: number) => void, onProcessing?: () => void): Promise<number> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.withCredentials = true;
    xhr.setRequestHeader("Accept", "application/json");
    if (onProgress) xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
    if (onProcessing) xhr.upload.onload = onProcessing;
    xhr.onerror = () => reject(new Error("the connection dropped"));
    xhr.onload = () => {
      let body: { doc?: { id: number }; errors?: { message: string }[] } = {};
      try {
        body = JSON.parse(xhr.responseText);
      } catch {}
      if (xhr.status < 300 && body.doc) resolve(body.doc.id);
      else reject(new Error(body.errors?.[0]?.message ?? `the server answered ${xhr.status}`));
    };
    xhr.send(form);
  });
}
