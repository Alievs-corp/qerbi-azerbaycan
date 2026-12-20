"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { revalidateSite } from "@/lib/revalidate";
import { azSlug, uniqueSlug } from "@/lib/slug";
import { type ArticleInput, type FormState, fieldErrors, MESSAGES, parseArticleForm } from "@/lib/validation";

const LIST = "/admin/meqaleler/";

const toData = (d: ArticleInput) => ({
  title: d.title, date: new Date(`${d.date}T00:00:00Z`), categories: d.categories, image: d.image || null,
  author: d.author || null, body: d.body, published: d.published,
});

async function freeSlug(title: string) {
  const base = azSlug(title) || "meqale";
  const taken = await prisma.article.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } });
  return uniqueSlug(base, new Set(taken.map((t) => t.slug)));
}

const isUniqueViolation = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

export async function createArticle(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseArticleForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (d.slug && (await prisma.article.findUnique({ where: { slug: d.slug } }))) return { errors: { slug: MESSAGES.slugTaken } };
  try {
    await prisma.article.create({ data: { ...toData(d), slug: d.slug || (await freeSlug(d.title)) } });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(LIST);
}

export async function updateArticle(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseArticleForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const current = await prisma.article.findUnique({ where: { id } });
  if (!current) return { errors: { form: "Məqalə tapılmadı. Ola bilər ki, artıq silinib." } };
  const slug = d.slug || current.slug;
  if (slug !== current.slug && (await prisma.article.findUnique({ where: { slug } }))) return { errors: { slug: MESSAGES.slugTaken } };
  try {
    await prisma.article.update({ where: { id }, data: { ...toData(d), slug } });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(LIST);
}

export async function deleteArticle(id: number): Promise<void> {
  await requireAdmin();
  await prisma.article.deleteMany({ where: { id } });
  revalidateSite();
  redirect(LIST);
}
