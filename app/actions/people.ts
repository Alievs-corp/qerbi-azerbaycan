"use server";

import { redirect } from "next/navigation";
import { freeSlug, isUniqueViolation } from "@/lib/admin-actions";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { revalidateSite } from "@/lib/revalidate";
import { type FormState, fieldErrors, MESSAGES, type PersonInput, parsePersonForm } from "@/lib/validation";

const LIST = "/admin/sexsiyyetler/";

const toData = (d: PersonInput) => ({
  name: d.name, years: d.years || null, image: d.image || null, excerpt: d.excerpt || null, body: d.body, videos: d.videos,
});
const personSlugs = async (base: string) =>
  (await prisma.person.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((p) => p.slug);

export async function createPerson(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parsePersonForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (d.slug && (await prisma.person.findUnique({ where: { slug: d.slug } }))) return { errors: { slug: MESSAGES.slugTaken } };
  const last = await prisma.person.aggregate({ _max: { sortOrder: true } });
  try {
    await prisma.person.create({
      data: { ...toData(d), slug: d.slug || (await freeSlug(d.name, "sexsiyyet", personSlugs)), sortOrder: (last._max.sortOrder ?? -1) + 1 },
    });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function updatePerson(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parsePersonForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const current = await prisma.person.findUnique({ where: { id } });
  if (!current) return { errors: { form: "Şəxsiyyət tapılmadı. Ola bilər ki, artıq silinib." } };
  const slug = d.slug || current.slug;
  if (slug !== current.slug && (await prisma.person.findUnique({ where: { slug } }))) return { errors: { slug: MESSAGES.slugTaken } };
  try {
    await prisma.person.update({ where: { id }, data: { ...toData(d), slug } });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(LIST));
}

export async function deletePerson(id: number): Promise<void> {
  await requireAdmin();
  await prisma.person.deleteMany({ where: { id } });
  revalidateSite();
  redirect(deletedFrom(LIST));
}
