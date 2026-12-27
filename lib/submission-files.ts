import "server-only";
import { prisma } from "./db";
import { checkKind, checkSize, FILE_MESSAGES, type FileType, mimeOf, partCount, partLength, typeFromName } from "./file-rules";
import { beginUpload, finishUpload, putPart, removeStored } from "./file-store";
import { detectFileType } from "./file-type";

const HOUR = 60 * 60 * 1000;
/** Files never sent with a form are removed after a day. */
const EXPIRES = 24 * HOUR;
/** Sent forms take files a little younger than that, so cleaning up can never race with sending. */
const USABLE = 23 * HOUR;
/** Files waiting for their form may take this much in total; stops someone from filling the storage. */
const MAX_WAITING_BYTES = 20 * 1024 ** 3;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/** Belongs to no submission, published video or ad. */
const UNATTACHED = { submissionId: null, video: null, ad: null };

/** An answer meant for the visitor. */
export class FileError extends Error {
  constructor(message: string, readonly status = 400) {
    super(message);
  }
}

export async function cleanUpExpired(now = Date.now()): Promise<void> {
  const old = await prisma.submissionFile.findMany({ where: { ...UNATTACHED, createdAt: { lt: new Date(now - EXPIRES) } }, take: 50 });
  for (const f of old) {
    await removeStored(f);
    await prisma.submissionFile.deleteMany({ where: { id: f.id, ...UNATTACHED } });
  }
}

export async function startFile(name: string, size: number): Promise<string> {
  const type = typeFromName(name);
  if (!type) throw new FileError(FILE_MESSAGES.badType);
  const problem = checkSize(type, size);
  if (problem) throw new FileError(problem);
  const waiting = await prisma.submissionFile.aggregate({ where: UNATTACHED, _sum: { size: true } });
  if ((waiting._sum.size ?? 0) + size > MAX_WAITING_BYTES) throw new FileError(FILE_MESSAGES.full, 503);
  return (await prisma.submissionFile.create({ data: { name: name.slice(-200), size } })).id;
}

export async function findFile(id: string) {
  return UUID.test(id) ? prisma.submissionFile.findUnique({ where: { id } }) : null;
}

/** The file waiting for part `n` and that part's exact length, or an error. */
export async function expectPart(id: string, n: number) {
  const file = await findFile(id);
  if (!file || file.submissionId) throw new FileError(FILE_MESSAGES.missing, 404);
  if (!Number.isInteger(n) || n < 1 || n > Math.min(file.parts.length + 1, partCount(file.size))) throw new FileError(FILE_MESSAGES.failed);
  return { file, length: partLength(file.size, n), stored: n <= file.parts.length };
}

/** Stores part `n`; true when the file is complete. A part that is already stored is accepted again. */
export async function storePart(id: string, n: number, body: Uint8Array): Promise<boolean> {
  const { file, length, stored } = await expectPart(id, n);
  if (stored) return file.ready;
  if (body.length !== length) throw new FileError(FILE_MESSAGES.failed);

  let { uploadId } = file;
  if (n === 1) {
    const type = detectFileType(body, file.name);
    const problem = type ? checkSize(type, file.size) : FILE_MESSAGES.badType;
    if (!type || problem) {
      await prisma.submissionFile.deleteMany({ where: { id } });
      throw new FileError(problem ?? FILE_MESSAGES.badType);
    }
    uploadId ??= await beginUpload(id, mimeOf(type));
    await prisma.submissionFile.update({ where: { id }, data: { type, uploadId } });
  }

  const ready = n === partCount(file.size);
  try {
    const parts = [...file.parts, await putPart(id, uploadId, n, body)];
    if (ready) await finishUpload(id, uploadId, parts);
    // Only if no other request stored this part meanwhile.
    await prisma.submissionFile.updateMany({ where: { id, parts: { equals: file.parts } }, data: { parts, ready } });
    return ready;
  } catch (e) {
    // The same part may have been sent twice at once, and the other request won.
    const now = await findFile(id);
    if (now && now.parts.length >= n) return now.ready;
    throw e;
  }
}

/** The finished, still unattached files behind `ids`, or null if any of them cannot be used. */
export async function attachable(ids: string[]) {
  if (!ids.every((id) => UUID.test(id))) return null;
  const files = await prisma.submissionFile.findMany({
    where: { id: { in: ids }, ready: true, ...UNATTACHED, createdAt: { gt: new Date(Date.now() - USABLE) } },
  });
  return files.length === ids.length ? files : null;
}

/** What is wrong with a newly uploaded video, or null. */
export async function videoProblem(id: string): Promise<string | null> {
  const file = (await attachable([id]))?.[0];
  return file ? checkKind("Video", file.type as FileType) : FILE_MESSAGES.missing;
}

/** Removes a file its video or ad no longer uses. If the storage is out of reach, the daily clean-up tries again. */
export async function dropFile(id: string): Promise<void> {
  const file = await findFile(id);
  if (!file) return;
  try {
    await removeStored(file);
    await prisma.submissionFile.deleteMany({ where: { id, ...UNATTACHED } });
  } catch (e) {
    console.error("video file removal failed", e);
  }
}
