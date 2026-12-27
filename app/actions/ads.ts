"use server";

import { redirect } from "next/navigation";
import { isUniqueViolation } from "@/lib/admin-actions";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { fullLink } from "@/lib/embed";
import { FILE_MESSAGES } from "@/lib/file-rules";
import { revalidateSite } from "@/lib/revalidate";
import { dropFile, videoProblem } from "@/lib/submission-files";
import { type FormState, fieldErrors, parseAdForm } from "@/lib/validation";

const LIST = "/admin/reklamlar/";
const taken: FormState = { errors: { file: FILE_MESSAGES.missing } };

/** Reads the form; a short link shared from a phone is first turned into the video's full address. */
async function parse(fd: FormData) {
  if (fd.get("source") === "link") fd.set("embed", await fullLink(String(fd.get("embed") ?? "")));
  return parseAdForm(fd);
}

export async function createAd(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = await parse(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const problem = d.fileId && (await videoProblem(d.fileId));
  if (problem) return { errors: { file: problem } };
  try {
    await prisma.ad.create({ data: d });
  } catch (e) {
    if (isUniqueViolation(e)) return taken;
    throw e;
  }
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function updateAd(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = await parse(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const gone = { errors: { form: "Reklam tapılmadı. Ola bilər ki, artıq silinib." } };
  const current = await prisma.ad.findUnique({ where: { id } });
  if (!current) return gone;
  const problem = d.fileId && d.fileId !== current.fileId && (await videoProblem(d.fileId));
  if (problem) return { errors: { file: problem } };
  try {
    const { count } = await prisma.ad.updateMany({ where: { id }, data: d });
    if (!count) return gone;
  } catch (e) {
    if (isUniqueViolation(e)) return taken;
    throw e;
  }
  if (current.fileId && current.fileId !== d.fileId) await dropFile(current.fileId);
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function deleteAd(id: number): Promise<void> {
  await requireAdmin();
  const ad = await prisma.ad.findUnique({ where: { id }, select: { fileId: true } });
  await prisma.ad.deleteMany({ where: { id } });
  if (ad?.fileId) await dropFile(ad.fileId);
  revalidateSite();
  redirect(deletedFrom(LIST));
}
