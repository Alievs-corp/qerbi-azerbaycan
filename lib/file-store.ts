import "server-only";
import { createReadStream } from "node:fs";
import { mkdir, open, rm } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import {
  AbortMultipartUploadCommand, CompleteMultipartUploadCommand, CreateMultipartUploadCommand, DeleteObjectCommand,
  GetObjectCommand, NoSuchUpload, UploadPartCommand,
} from "@aws-sdk/client-s3";
import { PART_BYTES } from "./file-rules";
import { s3, s3Bucket } from "./s3";

// Private storage for submission files: the S3 bucket, or local disk without one. Nothing here has a public address.
const DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "storage", "submissions");
/** `id` always comes from the database, never from the visitor. */
const diskPath = (id: string) => path.join(/*turbopackIgnore: true*/ DIR, id);
const object = (id: string) => ({ Bucket: s3Bucket(), Key: `submissions/${id}` });

/** Opens a multipart upload; null on local disk, which needs none. */
export async function beginUpload(id: string, contentType: string): Promise<string | null> {
  if (!s3Bucket()) return null;
  const res = await s3().send(new CreateMultipartUploadCommand({ ...object(id), ContentType: contentType }));
  return res.UploadId ?? null;
}

/** Stores part `n` (from 1) and returns its tag. Storing the same part again replaces it. */
export async function putPart(id: string, uploadId: string | null, n: number, body: Uint8Array): Promise<string> {
  if (uploadId) {
    const res = await s3().send(new UploadPartCommand({ ...object(id), UploadId: uploadId, PartNumber: n, Body: body }));
    return res.ETag ?? "";
  }
  await mkdir(DIR, { recursive: true });
  const file = await open(diskPath(id), n === 1 ? "w" : "r+");
  try {
    await file.write(body, 0, body.length, (n - 1) * PART_BYTES);
  } finally {
    await file.close();
  }
  return "disk";
}

export async function finishUpload(id: string, uploadId: string | null, tags: string[]): Promise<void> {
  if (!uploadId) return;
  const Parts = tags.map((ETag, i) => ({ ETag, PartNumber: i + 1 }));
  await s3().send(new CompleteMultipartUploadCommand({ ...object(id), UploadId: uploadId, MultipartUpload: { Parts } }));
}

/** Bytes `start`–`end`, both included. */
export async function readStored(id: string, start: number, end: number): Promise<ReadableStream> {
  if (!s3Bucket()) return Readable.toWeb(createReadStream(diskPath(id), { start, end })) as ReadableStream;
  const res = await s3().send(new GetObjectCommand({ ...object(id), Range: `bytes=${start}-${end}` }));
  return res.Body!.transformToWebStream();
}

/** Removes a finished or half-sent file. Safe to repeat. */
export async function removeStored(f: { id: string; uploadId: string | null; ready: boolean }): Promise<void> {
  if (!s3Bucket()) return rm(diskPath(f.id), { force: true });
  if (f.uploadId && !f.ready) {
    await s3().send(new AbortMultipartUploadCommand({ ...object(f.id), UploadId: f.uploadId })).catch((e) => {
      if (!(e instanceof NoSuchUpload)) throw e;
    });
  }
  await s3().send(new DeleteObjectCommand(object(f.id)));
}
