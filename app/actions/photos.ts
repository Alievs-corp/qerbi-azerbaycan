"use server";

import { redirect } from "next/navigation";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { revalidateSite } from "@/lib/revalidate";
import { type FormState, fieldErrors, parsePhotoForm, type PhotoInput } from "@/lib/validation";

/** Photos and videos share one page of the panel. */
const LIST = "/admin/videolar/";

const toData = (d: PhotoInput) => ({ image: d.image, title: d.title, description: d.description || null, place: d.place || null });

export async function createPhoto(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parsePhotoForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await prisma.photo.create({ data: toData(parsed.data) });
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function updatePhoto(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parsePhotoForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { count } = await prisma.photo.updateMany({ where: { id }, data: toData(parsed.data) });
  if (!count) return { errors: { form: "Foto tapılmadı. Ola bilər ki, artıq silinib." } };
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function deletePhoto(id: number): Promise<void> {
  await requireAdmin();
  await prisma.photo.deleteMany({ where: { id } });
  revalidateSite();
  redirect(deletedFrom(LIST));
}
