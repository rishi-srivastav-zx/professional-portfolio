import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";
import { compressImage } from "../src/utils/imageCompressor.js";

async function makeGradientRaw(width: number, height: number, channels: 3 | 4 = 3): Promise<Buffer> {
  const buf = Buffer.alloc(width * height * channels);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const idx = (y * width + x) * channels;
      buf[idx] = (x * 255) / width;
      buf[idx + 1] = (y * 255) / height;
      buf[idx + 2] = ((x + y) * 127) / (width + height);
      if (channels === 4) {
        buf[idx + 3] = x < width / 2 ? 255 : 0;
      }
    }
  }
  return buf;
}

describe("Reusable Sharp Image Compression Utility", () => {
  it("1. Compresses & optimizes a JPEG image", async () => {
    const raw = await makeGradientRaw(1800, 1200, 3);
    const jpegInput = await sharp(raw, { raw: { width: 1800, height: 1200, channels: 3 } })
      .jpeg({ quality: 100 })
      .toBuffer();

    const result = await compressImage(jpegInput, {
      outputFormat: "jpeg",
      quality: 78,
      maxWidth: 1200,
      maxHeight: 900,
    });

    assert.equal(result.format, "jpeg");
    assert.equal(result.mimeType, "image/jpeg");
    assert.ok(result.compressedSize < result.originalSize);
    assert.ok(result.width <= 1200 && result.height <= 900);
    console.log(
      `[JPEG] ${result.originalSize}B (${result.originalWidth}x${result.originalHeight}) -> ${result.compressedSize}B (${result.width}x${result.height}) [${result.compressionPercent}% saved]`,
    );
  });

  it("2. Compresses a PNG and preserves alpha transparency", async () => {
    const raw = await makeGradientRaw(900, 600, 4);
    const pngInput = await sharp(raw, { raw: { width: 900, height: 600, channels: 4 } })
      .png({ compressionLevel: 0 })
      .toBuffer();

    const result = await compressImage(pngInput, {
      outputFormat: "png",
      quality: 80,
      maxWidth: 900,
      maxHeight: 600,
    });

    const outMeta = await sharp(result.buffer).metadata();
    assert.equal(outMeta.hasAlpha, true);
    assert.equal(result.format, "png");
    assert.ok(result.compressedSize < result.originalSize);
    console.log(
      `[PNG+Alpha] ${result.originalSize}B -> ${result.compressedSize}B [${result.compressionPercent}% saved]`,
    );
  });

  it("3. Converts large PNG to WebP using blogFeatured preset", async () => {
    const raw = await makeGradientRaw(2400, 1350, 3);
    const pngInput = await sharp(raw, { raw: { width: 2400, height: 1350, channels: 3 } })
      .png()
      .toBuffer();

    const result = await compressImage(pngInput, "blogFeatured");
    assert.equal(result.format, "webp");
    assert.equal(result.mimeType, "image/webp");
    assert.ok(result.width <= 1600 && result.height <= 900);
    assert.ok(result.compressedSize < result.originalSize);
    console.log(
      `[WebP blogFeatured] ${result.originalSize}B (2400x1350) -> ${result.compressedSize}B (${result.width}x${result.height}) [${result.compressionPercent}% saved]`,
    );
  });

  it("4. Converts image to AVIF format", async () => {
    const raw = await makeGradientRaw(800, 600, 3);
    const pngInput = await sharp(raw, { raw: { width: 800, height: 600, channels: 3 } })
      .png()
      .toBuffer();

    const result = await compressImage(pngInput, {
      outputFormat: "avif",
      quality: 65,
    });
    assert.equal(result.format, "avif");
    assert.equal(result.mimeType, "image/avif");
    assert.ok(result.compressedSize > 0);
    console.log(
      `[AVIF] ${result.originalSize}B -> ${result.compressedSize}B [${result.compressionPercent}% saved]`,
    );
  });

  it("5. Does NOT enlarge images smaller than maxWidth/maxHeight", async () => {
    const raw = await makeGradientRaw(320, 200, 3);
    const smallInput = await sharp(raw, { raw: { width: 320, height: 200, channels: 3 } })
      .png()
      .toBuffer();

    const result = await compressImage(smallInput, "blogFeatured");
    assert.equal(result.width, 320);
    assert.equal(result.height, 200);
  });

  it("6. Preserves transparency if caller asks for JPEG on transparent PNG", async () => {
    const raw = await makeGradientRaw(200, 200, 4);
    const alphaPng = await sharp(raw, { raw: { width: 200, height: 200, channels: 4 } })
      .png()
      .toBuffer();

    const result = await compressImage(alphaPng, { outputFormat: "jpeg" });
    assert.equal(result.format, "webp"); // auto-switched to preserve alpha
    const outMeta = await sharp(result.buffer).metadata();
    assert.equal(outMeta.hasAlpha, true);
  });

  it("7. Retains original buffer when re-encoding would grow the file", async () => {
    // Already tightly-compressed tiny PNG
    const tiny = await sharp({
      create: { width: 64, height: 64, channels: 3, background: { r: 20, g: 40, b: 80 } },
    })
      .png({ compressionLevel: 9 })
      .toBuffer();

    const result = await compressImage(tiny, {
      outputFormat: "original",
      quality: 100,
    });
    assert.ok(result.compressedSize <= result.originalSize);
  });

  it("8. Rejects invalid, empty, and corrupted image buffers", async () => {
    await assert.rejects(() => compressImage(Buffer.alloc(0)), /empty/);
    await assert.rejects(() => compressImage(Buffer.from("not an image")), /Invalid|corrupted/);
    await assert.rejects(
      () => compressImage(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0xde, 0xad])),
      /Invalid|corrupted/,
    );
  });
});
