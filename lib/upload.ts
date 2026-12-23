import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { putUpload, s3Bucket } from "./s3";
import { MAX_IMAGE_BYTES, UPLOAD_MESSAGES } from "./upload-rules";

export type ImageType = "jpg" | "png" | "webp";

export class UploadError extends Error {}

const CONTENT_TYPE: Record<ImageType, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** Where uploads live without a bucket or Vercel Blob (local development). Served by app/uploads/[name]/route.ts. */
export const UPLOAD_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "uploads");

const starts = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));

/** Decides the type from the file's first bytes; the name and the browser's stated type are not trusted. */
export function detectImageType(b: Uint8Array): ImageType | null {
  if (b.length >= 3 && starts(b, [0xff, 0xd8, 0xff])) return "jpg";
  if (b.length >= 8 && starts(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (b.length >= 12 && starts(b, ascii("RIFF")) && starts(b, ascii("WEBP"), 8)) return "webp";
  return null;
}

const NAME = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;

/** Absolute path of a locally stored upload, or null for any name saveImage could not have produced. */
export function localUploadPath(name: string, dir = UPLOAD_DIR): string | null {
  return NAME.test(name) ? path.join(/*turbopackIgnore: true*/ dir, name) : null;
}

export function contentTypeOf(name: string): string {
  return CONTENT_TYPE[name.split(".").pop() as ImageType];
}

/** Validates and stores an image; returns its public URL (/uploads/… for the S3 bucket or local disk, else the Vercel Blob URL). */
export async function saveImage(file: File, opts: { dir?: string } = {}): Promise<string> {
  if (!file || file.size === 0) throw new UploadError(UPLOAD_MESSAGES.empty);
  if (file.size > MAX_IMAGE_BYTES) throw new UploadError(UPLOAD_MESSAGES.tooBig);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = detectImageType(bytes);
  if (!type) throw new UploadError(UPLOAD_MESSAGES.badType);

  const name = `${randomUUID()}.${type}`;
  if (s3Bucket()) {
    await putUpload(name, bytes, CONTENT_TYPE[type]);
    return `/uploads/${name}`;
  }
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`uploads/${name}`, Buffer.from(bytes), { access: "public", contentType: CONTENT_TYPE[type] });
    return blob.url;
  }
  const dir = opts.dir ?? UPLOAD_DIR;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(/*turbopackIgnore: true*/ dir, name), bytes);
  return `/uploads/${name}`;
}
