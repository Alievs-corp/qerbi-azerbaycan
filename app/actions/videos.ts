"use server";

import { redirect } from "next/navigation";
import { isUniqueViolation } from "@/lib/admin-actions";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { revalidateSite } from "@/lib/revalidate";
import { type FormState, fieldErrors, MESSAGES, parseVideoForm, type VideoInput } from "@/lib/validation";

const LIST = "/admin/videolar/";

const toData = (d: VideoInput) => ({ youtubeId: d.link, title: d.title, description: d.description || null, place: d.place || null });

export async function createVideo(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseVideoForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    await prisma.video.create({ data: toData(parsed.data) });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { link: MESSAGES.videoTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function updateVideo(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseVideoForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  try {
    const { count } = await prisma.video.updateMany({ where: { id }, data: toData(parsed.data) });
    if (!count) return { errors: { form: "Video tapılmadı. Ola bilər ki, artıq silinib." } };
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { link: MESSAGES.videoTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function deleteVideo(id: number): Promise<void> {
  await requireAdmin();
  await prisma.video.deleteMany({ where: { id } });
  revalidateSite();
  redirect(deletedFrom(LIST));
}
