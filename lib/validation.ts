import { z } from "zod";
import { textToBlocks } from "./blocks";

export type FieldErrors = Record<string, string>;
export type FormState = { errors?: FieldErrors };

export const MESSAGES = {
  slugTaken: "Bu slug artıq var",
  slugFormat: "Slug yalnız kiçik latın hərfləri, rəqəm və tire ola bilər",
} as const;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isIsoDate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "");

const slugField = z.string().trim().refine((s) => s === "" || SLUG.test(s), MESSAGES.slugFormat);
/** Stored images are site paths (/media, /uploads) or https URLs (Vercel Blob). */
const imageField = z.string().trim().refine((s) => s === "" || /^\/(media|uploads)\/[\w./-]+$/.test(s) || /^https:\/\/[^\s"'<>]+$/.test(s), "Şəkil ünvanı düzgün deyil");
const bodyField = z.string().transform(textToBlocks).refine((b) => b.length > 0, "Mətn tələb olunur");

const articleSchema = z.object({
  title: z.string().trim().min(1, "Başlıq tələb olunur").max(300, "Başlıq çox uzundur"),
  slug: slugField,
  date: z.string().trim().refine(isIsoDate, "Tarix düzgün deyil"),
  categories: z.array(z.enum(["tarix", "medeni-irs"], { message: "Kateqoriya düzgün deyil" })).min(1, "Ən azı bir kateqoriya seçin"),
  image: imageField,
  author: z.string().trim().max(200, "Müəllif adı çox uzundur"),
  body: bodyField,
  published: z.boolean(),
});
export type ArticleInput = z.infer<typeof articleSchema>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

export function parseArticleForm(fd: FormData) {
  return articleSchema.safeParse({
    title: str(fd, "title"), slug: str(fd, "slug"), date: str(fd, "date"),
    categories: fd.getAll("categories").map(String), image: str(fd, "image"), author: str(fd, "author"),
    body: str(fd, "body"), published: fd.get("published") === "on",
  });
}

const optional = (max: number, message: string) => z.string().trim().max(max, message);
const nameField = z.string().trim().min(1, "Ad tələb olunur").max(200, "Ad çox uzundur");
const summaryField = z.string().trim().min(1, "Qısa məlumat tələb olunur").max(1000, "Qısa məlumat çox uzundur");

const personSchema = z.object({
  name: nameField, slug: slugField, years: optional(60, "İllər çox uzundur"), image: imageField,
  excerpt: optional(600, "Qısa təsvir çox uzundur"), body: bodyField,
});
export type PersonInput = z.infer<typeof personSchema>;

const regionSchema = z.object({ name: nameField, slug: slugField, summary: summaryField, source: optional(300, "Mənbə çox uzundur") });
export type RegionInput = z.infer<typeof regionSchema>;

/** A village body may be left empty: the page then shows the summary. */
const settlementSchema = z
  .object({ name: nameField, slug: slugField, summary: summaryField, body: z.string().transform(textToBlocks), status: optional(50, "Status çox uzundur") })
  .transform((d) => ({ ...d, body: d.body.length ? d.body : [{ type: "p" as const, text: d.summary }] }));
export type SettlementInput = z.infer<typeof settlementSchema>;

const pick = (fd: FormData, keys: string[]) => Object.fromEntries(keys.map((k) => [k, str(fd, k)]));

export const parsePersonForm = (fd: FormData) => personSchema.safeParse(pick(fd, ["name", "slug", "years", "image", "excerpt", "body"]));
export const parseRegionForm = (fd: FormData) => regionSchema.safeParse(pick(fd, ["name", "slug", "summary", "source"]));
export const parseSettlementForm = (fd: FormData) => settlementSchema.safeParse(pick(fd, ["name", "slug", "summary", "body", "status"]));
