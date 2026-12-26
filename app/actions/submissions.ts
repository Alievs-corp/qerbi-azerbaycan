"use server";

import { redirect } from "next/navigation";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { checkKind, FILE_MESSAGES, type FileType, MAX_FILES } from "@/lib/file-rules";
import { removeStored } from "@/lib/file-store";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { attachable } from "@/lib/submission-files";
import { isStatus } from "@/lib/submission-rules";
import { type FieldErrors, fieldErrors, parseSubmissionForm } from "@/lib/validation";

export type SubmitState = { ok?: boolean; errors?: FieldErrors };

const HOUR = 60 * 60 * 1000;

/** Public "Material göndər" / contact form. */
export async function submitMaterial(_prev: SubmitState, fd: FormData): Promise<SubmitState> {
  // Hidden field people never see; bots fill it. Answer as if it worked.
  if (String(fd.get("website") ?? "").trim()) return { ok: true };
  const parsed = parseSubmissionForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const fileIds = [...new Set(fd.getAll("files").map(String))];
  if (fileIds.length > MAX_FILES) return { errors: { files: FILE_MESSAGES.tooMany } };
  const files = await attachable(fileIds);
  if (!files) return { errors: { files: FILE_MESSAGES.missing } };
  const misfit = files.map((f) => checkKind(d.kind, f.type as FileType)).find(Boolean);
  if (misfit) return { errors: { files: misfit } };
  const ip = await clientIp();
  if (!rateLimit(`submit:${ip}`, 5, HOUR)) return { errors: { form: "Çox müraciət göndərildi. Bir saat sonra yenidən cəhd edin." } };
  await prisma.submission.create({
    data: {
      name: d.name, phone: d.phone, email: d.email || null, kind: d.kind, place: d.place || null,
      description: d.description, link: d.link || null, youtube: d.youtube || null, ip,
      files: { connect: files.map((f) => ({ id: f.id, submissionId: null })) },
    },
  });
  return { ok: true };
}

export async function setSubmissionStatus(id: number, status: string): Promise<void> {
  await requireAdmin();
  if (isStatus(status)) await prisma.submission.updateMany({ where: { id }, data: { status } });
  redirect(savedAt(`/admin/muracietler/${id}/`));
}

export async function deleteSubmission(id: number): Promise<void> {
  await requireAdmin();
  // The bytes first: if that fails, the submission stays and can be deleted again.
  for (const f of await prisma.submissionFile.findMany({ where: { submissionId: id } })) await removeStored(f);
  await prisma.submission.deleteMany({ where: { id } });
  redirect(deletedFrom("/admin/muracietler/"));
}
