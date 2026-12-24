"use server";

import { redirect } from "next/navigation";
import { isUniqueViolation } from "@/lib/admin-actions";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { checkKind, FILE_MESSAGES, type FileType } from "@/lib/file-rules";
import { revalidateSite } from "@/lib/revalidate";
import { attachable, dropFile } from "@/lib/submission-files";
import { type FormState, fieldErrors, MESSAGES, parseVideoForm, type VideoInput } from "@/lib/validation";

const LIST = "/admin/videolar/";

/** What is wrong with a newly uploaded file, or null. */
async function fileProblem(id: string): Promise<string | null> {
  const file = (await attachable([id]))?.[0];
  return file ? checkKind("Video", file.type as FileType) : FILE_MESSAGES.missing;
}

const taken = (d: VideoInput): FormState => ({ errors: d.fileId ? { file: FILE_MESSAGES.missing } : { link: MESSAGES.videoTaken } });

export async function createVideo(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseVideoForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const problem = d.fileId && (await fileProblem(d.fileId));
  if (problem) return { errors: { file: problem } };
  try {
    await prisma.video.create({ data: d });
  } catch (e) {
    if (isUniqueViolation(e)) return taken(d);
    throw e;
  }
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function updateVideo(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseVideoForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const gone = { errors: { form: "Video tapılmadı. Ola bilər ki, artıq silinib." } };
  const current = await prisma.video.findUnique({ where: { id } });
  if (!current) return gone;
  const problem = d.fileId && d.fileId !== current.fileId && (await fileProblem(d.fileId));
  if (problem) return { errors: { file: problem } };
  try {
    const { count } = await prisma.video.updateMany({ where: { id }, data: d });
    if (!count) return gone;
  } catch (e) {
    if (isUniqueViolation(e)) return taken(d);
    throw e;
  }
  if (current.fileId && current.fileId !== d.fileId) await dropFile(current.fileId);
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function deleteVideo(id: number): Promise<void> {
  await requireAdmin();
  const video = await prisma.video.findUnique({ where: { id }, select: { fileId: true } });
  await prisma.video.deleteMany({ where: { id } });
  if (video?.fileId) await dropFile(video.fileId);
  revalidateSite();
  redirect(deletedFrom(LIST));
}
