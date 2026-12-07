import sharp, { type Metadata, type OutputInfo } from "sharp";
import { HttpError } from "@/lib/admin/http";

export const ALLOWED_SCREENSHOT_MIMES = ["image/png", "image/jpeg", "image/webp"] as const;
export type AllowedScreenshotMime = (typeof ALLOWED_SCREENSHOT_MIMES)[number];

export const MAX_SCREENSHOT_BYTES = 2 * 1024 * 1024; // 2 MB raw cap
export const MAX_SCREENSHOT_PIXELS = 4096 * 4096; // Anti decompression-bomb cap
export const MAX_SCREENSHOT_EDGE = 1280; // Normalized max width/height for fast vision diagnosis

export interface SanitizedScreenshot {
  mimeType: "image/webp";
  base64: string;
  width: number;
  height: number;
  byteLength: number;
}

function detectMagicImageFormat(buffer: Buffer): "png" | "jpeg" | "webp" | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }
  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "webp";
  }
  return null;
}

/**
 * Validates raw upload bytes, verifies real binary image content (magic bytes + sharp decode),
 * enforces size & decompression-bomb limits, strips all EXIF/XMP/IPTC/ICC metadata by
 * re-encoding cleanly to WebP in memory, and never persists image bytes to disk or logs.
 */
export async function sanitizeAdvisorScreenshot(
  rawBuffer: Buffer,
  declaredMime: string
): Promise<SanitizedScreenshot> {
  if (!Buffer.isBuffer(rawBuffer) || rawBuffer.length === 0) {
    throw new HttpError(400, "Screenshot file is empty.");
  }
  if (rawBuffer.length > MAX_SCREENSHOT_BYTES) {
    throw new HttpError(413, "Screenshot exceeds the 2 MB limit. Crop or compress the image first.");
  }

  const normalizedMime = (declaredMime || "").split(";")[0].trim().toLowerCase();
  if (!(ALLOWED_SCREENSHOT_MIMES as readonly string[]).includes(normalizedMime)) {
    throw new HttpError(
      415,
      "Only PNG, JPEG, or WebP screenshots are accepted. Do not upload SVGs, PDFs, or other files."
    );
  }

  const magic = detectMagicImageFormat(rawBuffer);
  if (!magic) {
    throw new HttpError(400, "The uploaded file is not a valid PNG, JPEG, or WebP image.");
  }

  let metadata: Metadata;
  try {
    metadata = await sharp(rawBuffer, {
      limitInputPixels: MAX_SCREENSHOT_PIXELS,
      pages: 1,
      failOn: "error",
    }).metadata();
  } catch {
    throw new HttpError(400, "The screenshot image could not be decoded safely.");
  }

  if (
    !metadata.format ||
    !["png", "jpeg", "webp"].includes(metadata.format) ||
    !metadata.width ||
    !metadata.height ||
    metadata.width < 16 ||
    metadata.height < 16
  ) {
    throw new HttpError(400, "Upload a readable PNG, JPEG, or WebP screenshot (at least 16×16 px).");
  }

  // Re-encoding without .withMetadata() strips EXIF, GPS, XMP, IPTC, comments, and embedded thumbnails.
  let cleaned: { data: Buffer; info: OutputInfo };
  try {
    cleaned = await sharp(rawBuffer, {
      limitInputPixels: MAX_SCREENSHOT_PIXELS,
      pages: 1,
      failOn: "error",
    })
      .rotate()
      .resize({
        width: MAX_SCREENSHOT_EDGE,
        height: MAX_SCREENSHOT_EDGE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw new HttpError(400, "Failed to sanitize screenshot image.");
  }

  return {
    mimeType: "image/webp",
    base64: cleaned.data.toString("base64"),
    width: cleaned.info.width,
    height: cleaned.info.height,
    byteLength: cleaned.data.length,
  };
}
