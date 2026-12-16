import { writeFile } from "fs/promises";
import os from "os";
import path from "path";
import { beforeAll, describe, expect, it } from "vitest";
import sharp from "sharp";
import type { Payload } from "payload";
import { getTestPayload } from "./helpers/payload";

let payload: Payload;

beforeAll(async () => {
  payload = await getTestPayload();
});

async function image(width: number, height: number, format: "png" | "webp" | "avif" | "gif") {
  return sharp({ create: { width, height, channels: 3, background: "#3366cc" } })[format]().toBuffer();
}

function upload(data: Buffer, name: string, mimetype: string, alt?: string) {
  return payload.create({
    collection: "media",
    data: alt ? { alt } : {},
    file: { data, name, mimetype, size: data.length },
  });
}

describe("Media", () => {
  it("shrinks images wider than 2560 px and makes web-sized copies", async () => {
    const doc = await upload(await image(3200, 1600, "png"), "wide.png", "image/png");
    expect(doc.width).toBe(2560);
    expect(doc.height).toBe(1280);
    expect(doc.sizes?.thumbnail?.width).toBe(400);
    expect(doc.sizes?.card?.width).toBe(800);
    expect(doc.sizes?.large?.width).toBe(1600);
  });

  it("accepts WebP and AVIF, with alt text optional", async () => {
    const webp = await upload(await image(600, 400, "webp"), "photo.webp", "image/webp");
    expect(webp.alt ?? null).toBeNull();
    const avif = await upload(await image(600, 400, "avif"), "photo.avif", "image/avif", "A blue square");
    expect(avif.alt).toBe("A blue square");
  });

  it("refuses other file types", async () => {
    await expect(upload(await image(100, 100, "gif"), "anim.gif", "image/gif")).rejects.toThrow();
  });

  it("refuses files over 10 MB", async () => {
    // Random noise doesn't compress: about 12 MB as an uncompressed PNG.
    const noisy = await sharp({
      create: { width: 2000, height: 2000, channels: 3, background: "#000", noise: { type: "gaussian", mean: 128, sigma: 60 } },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();
    expect(noisy.length).toBeGreaterThan(10 * 1024 * 1024);
    await expect(upload(noisy, "huge.png", "image/png")).rejects.toThrow(/10 MB/);

    // A browser upload to Blob that claims to be small: Payload fetches it back to a temporary file first.
    const fetched = path.join(os.tmpdir(), `fetched-${Date.now()}.png`);
    await writeFile(fetched, noisy);
    await expect(
      payload.create({
        collection: "media",
        data: {},
        file: { data: Buffer.alloc(0), name: "claims-small.png", mimetype: "image/png", size: 1000, tempFilePath: fetched },
      }),
    ).rejects.toThrow(/10 MB/);
  });
});
