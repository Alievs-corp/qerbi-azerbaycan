"use server";

import { redirect } from "next/navigation";
import { freeSlug, isUniqueViolation } from "@/lib/admin-actions";
import { deletedFrom, savedAt } from "@/lib/admin-notice";
import { requireAdmin } from "@/lib/auth/guard";
import { prisma } from "@/lib/db";
import { revalidateSite } from "@/lib/revalidate";
import {
  type FormState, fieldErrors, MESSAGES, parseRegionForm, parseSettlementForm, type RegionInput, type SettlementInput,
} from "@/lib/validation";

const LIST = "/admin/mahallar/";
const regionPage = (id: number) => `/admin/mahallar/${id}/`;

const regionData = (d: RegionInput) => ({ name: d.name, summary: d.summary, source: d.source || null, image: d.image || null, videos: d.videos });
const villageData = (d: SettlementInput) => ({ name: d.name, summary: d.summary, body: d.body, status: d.status || null, image: d.image || null, videos: d.videos });

const regionSlugs = async (base: string) =>
  (await prisma.region.findMany({ where: { slug: { startsWith: base } }, select: { slug: true } })).map((r) => r.slug);
const villageSlugs = (regionId: number) => async (base: string) =>
  (await prisma.settlement.findMany({ where: { regionId, slug: { startsWith: base } }, select: { slug: true } })).map((s) => s.slug);

// ---- regions ----

export async function createRegion(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseRegionForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (d.slug && (await prisma.region.findUnique({ where: { slug: d.slug } }))) return { errors: { slug: MESSAGES.slugTaken } };
  let id: number;
  try {
    ({ id } = await prisma.region.create({ data: { ...regionData(d), slug: d.slug || (await freeSlug(d.name, "mahal", regionSlugs)) } }));
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(regionPage(id)));
}

export async function updateRegion(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseRegionForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const current = await prisma.region.findUnique({ where: { id } });
  if (!current) return { errors: { form: "Mahal tapılmadı. Ola bilər ki, artıq silinib." } };
  const slug = d.slug || current.slug;
  if (slug !== current.slug && (await prisma.region.findUnique({ where: { slug } }))) return { errors: { slug: MESSAGES.slugTaken } };
  try {
    await prisma.region.update({ where: { id }, data: { ...regionData(d), slug } });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(regionPage(id)));
}

export async function deleteRegion(id: number): Promise<FormState> {
  await requireAdmin();
  if (await prisma.settlement.count({ where: { regionId: id } })) return { errors: { form: "Əvvəlcə bu mahalın kəndlərini silin" } };
  await prisma.region.deleteMany({ where: { id } });
  revalidateSite();
  redirect(deletedFrom(LIST));
}

// ---- settlements (villages) ----

export async function createSettlement(regionId: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseSettlementForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  if (!(await prisma.region.findUnique({ where: { id: regionId } }))) return { errors: { form: "Mahal tapılmadı. Ola bilər ki, artıq silinib." } };
  if (d.slug && (await prisma.settlement.findUnique({ where: { regionId_slug: { regionId, slug: d.slug } } }))) {
    return { errors: { slug: MESSAGES.slugTaken } };
  }
  const last = await prisma.settlement.aggregate({ where: { regionId }, _max: { sortOrder: true } });
  try {
    await prisma.settlement.create({
      data: {
        ...villageData(d), regionId, sortOrder: (last._max.sortOrder ?? -1) + 1,
        slug: d.slug || (await freeSlug(d.name, "kend", villageSlugs(regionId))),
      },
    });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(regionPage(regionId)));
}

export async function updateSettlement(id: number, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseSettlementForm(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const d = parsed.data;
  const current = await prisma.settlement.findUnique({ where: { id } });
  if (!current) return { errors: { form: "Kənd tapılmadı. Ola bilər ki, artıq silinib." } };
  const slug = d.slug || current.slug;
  if (slug !== current.slug && (await prisma.settlement.findUnique({ where: { regionId_slug: { regionId: current.regionId, slug } } }))) {
    return { errors: { slug: MESSAGES.slugTaken } };
  }
  try {
    await prisma.settlement.update({ where: { id }, data: { ...villageData(d), slug } });
  } catch (e) {
    if (isUniqueViolation(e)) return { errors: { slug: MESSAGES.slugTaken } };
    throw e;
  }
  revalidateSite();
  redirect(savedAt(regionPage(current.regionId)));
}

export async function deleteSettlement(id: number): Promise<void> {
  await requireAdmin();
  const current = await prisma.settlement.findUnique({ where: { id }, select: { regionId: true } });
  if (!current) redirect(LIST);
  await prisma.settlement.delete({ where: { id } });
  revalidateSite();
  redirect(deletedFrom(regionPage(current.regionId)));
}
