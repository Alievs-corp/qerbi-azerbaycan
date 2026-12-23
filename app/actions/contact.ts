"use server";

import { redirect } from "next/navigation";
import { savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { revalidateSite } from "@/lib/revalidate";
import { type FormState, fieldErrors, parseContactForm } from "@/lib/validation";

/** There is one set of contact details: the row with id 1. */
export async function updateContact(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseContactForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  await prisma.contact.upsert({ where: { id: 1 }, create: { id: 1, ...parsed.data }, update: parsed.data });
  revalidateSite();
  redirect(savedAt("/admin/elaqe/"));
}
