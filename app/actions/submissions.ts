"use server";

import { redirect } from "next/navigation";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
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
  const ip = await clientIp();
  if (!rateLimit(`submit:${ip}`, 5, HOUR)) return { errors: { form: "Çox müraciət göndərildi. Bir saat sonra yenidən cəhd edin." } };
  const d = parsed.data;
  await prisma.submission.create({
    data: {
      name: d.name, phone: d.phone, email: d.email || null, kind: d.kind, place: d.place || null,
      description: d.description, link: d.link || null, ip,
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
  await prisma.submission.deleteMany({ where: { id } });
  redirect(deletedFrom("/admin/muracietler/"));
}
