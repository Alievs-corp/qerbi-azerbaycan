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
