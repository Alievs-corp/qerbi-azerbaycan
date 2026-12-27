import { z } from "zod";
import { isAdPlace } from "./ads";
import { textToBlocks } from "./blocks";
import { parseEmbed } from "./embed";
import { type Network, SOCIAL_KEYS, NETWORKS, socialUrl } from "./social";
import { KINDS } from "./submission-rules";
import { isVideoPage } from "./video-pages";
import { youtubeId, youtubeLink } from "./youtube";
import { MAX_GALLERY_IMAGES, UPLOAD_MESSAGES } from "./upload-rules";

export type FieldErrors = Record<string, string>;
export type FormState = { errors?: FieldErrors };

export const MESSAGES = {
  slugTaken: "Bu slug artıq var",
  youtube: "YouTube linki düzgün deyil",
  videoTaken: "Bu video artıq əlavə olunub",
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
const isImageUrl = (s: string) => /^\/(media|uploads)\/[\w./-]+$/.test(s) || /^https:\/\/[^\s"'<>]+$/.test(s);
const imageField = z.string().trim().refine((s) => s === "" || isImageUrl(s), "Şəkil ünvanı düzgün deyil");
const optionalBody = z.string().transform(textToBlocks)
  .refine((b) => b.every((x) => x.type !== "img" || isImageUrl(x.src)), "Mətndəki şəklin ünvanı düzgün deyil");
const bodyField = optionalBody.refine((b) => b.length > 0, "Mətn tələb olunur");

const MAX_VIDEOS = 20;
/** YouTube links, one per line, become the video codes kept in the database. */
const videosField = z.string().transform((s, ctx) => {
  const links = s.split(/\s+/).filter(Boolean);
  const wrong = links.find((l) => !youtubeId(l));
  const ids = [...new Set(links.map((l) => youtubeId(l) ?? ""))];
  if (!wrong && ids.length <= MAX_VIDEOS) return ids;
  ctx.addIssue({ code: "custom", message: wrong ? `${MESSAGES.youtube}: ${wrong.slice(0, 200)}` : `Ən çox ${MAX_VIDEOS} video ola bilər` });
  return z.NEVER;
});

const articleSchema = z.object({
  title: z.string().trim().min(1, "Başlıq tələb olunur").max(300, "Başlıq çox uzundur"),
  slug: slugField,
  date: z.string().trim().refine(isIsoDate, "Tarix düzgün deyil"),
  categories: z.array(z.enum(["tarix", "medeni-irs"], { message: "Kateqoriya düzgün deyil" })).min(1, "Ən azı bir kateqoriya seçin"),
  image: imageField,
  images: z.array(imageField).max(MAX_GALLERY_IMAGES, UPLOAD_MESSAGES.tooMany).transform((xs) => [...new Set(xs.filter(Boolean))]),
  author: z.string().trim().max(200, "Müəllif adı çox uzundur"),
  body: bodyField,
  videos: videosField,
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
    categories: fd.getAll("categories").map(String), image: str(fd, "image"), images: fd.getAll("images").map(String), author: str(fd, "author"),
    body: str(fd, "body"), videos: str(fd, "videos"), published: fd.get("published") === "on",
  });
}

const optional = (max: number, message: string) => z.string().trim().max(max, message);
const nameField = z.string().trim().min(1, "Ad tələb olunur").max(200, "Ad çox uzundur");
const summaryField = z.string().trim().min(1, "Qısa məlumat tələb olunur").max(1000, "Qısa məlumat çox uzundur");

const personSchema = z.object({
  name: nameField, slug: slugField, years: optional(60, "İllər çox uzundur"), image: imageField,
  excerpt: optional(600, "Qısa təsvir çox uzundur"), body: bodyField, videos: videosField,
});
export type PersonInput = z.infer<typeof personSchema>;

const regionSchema = z.object({ name: nameField, slug: slugField, summary: summaryField, source: optional(300, "Mənbə çox uzundur"), image: imageField, videos: videosField });
export type RegionInput = z.infer<typeof regionSchema>;

/** A village body may be left empty: the page then shows the summary. */
const settlementSchema = z
  .object({ name: nameField, slug: slugField, summary: summaryField, body: optionalBody, status: optional(50, "Status çox uzundur"), image: imageField, videos: videosField })
  .transform((d) => ({ ...d, body: d.body.length ? d.body : [{ type: "p" as const, text: d.summary }] }));
export type SettlementInput = z.infer<typeof settlementSchema>;

const mediaText = {
  title: z.string().trim().min(1, "Başlıq tələb olunur").max(300, "Başlıq çox uzundur"),
  description: optional(600, "Qısa təsvir çox uzundur").transform((s) => s || null),
  place: optional(200, "Yer adı çox uzundur").transform((s) => s || null),
};

const pagesField = z.array(z.string().refine(isVideoPage, "Səhifə düzgün deyil")).min(1, "Ən azı bir səhifə seçin").transform((xs) => [...new Set(xs)]);

/** The link becomes the video code kept in the database. */
const youtubeVideoSchema = z.object({
  link: z.string().transform((s, ctx) => {
    const id = youtubeId(s);
    if (id) return id;
    ctx.addIssue({ code: "custom", message: MESSAGES.youtube });
    return z.NEVER;
  }),
  pages: pagesField,
  ...mediaText,
}).transform(({ link, ...text }) => ({ ...text, youtubeId: link as string | null, fileId: null as string | null, poster: null as string | null }));
const fileVideoSchema = z.object({ file: z.uuid("Video seçin"), poster: imageField, pages: pagesField, ...mediaText })
  .transform(({ file, poster, ...text }) => ({ ...text, youtubeId: null as string | null, fileId: file as string | null, poster: poster || null }));
export type VideoInput = z.infer<typeof youtubeVideoSchema>;

const dayField = z.string().trim().refine((s) => s === "" || isIsoDate(s), "Tarix düzgün deyil").transform((s) => (s ? new Date(s) : null));
const adFields = {
  name: z.string().trim().min(1, "Ad tələb olunur").max(200, "Ad çox uzundur"),
  link: z.string().trim().max(1000, "Link çox uzundur").transform((s, ctx) => {
    const url = s && socialUrl(s);
    if (url !== null) return url || null;
    ctx.addIssue({ code: "custom", message: "Link düzgün deyil" });
    return z.NEVER;
  }),
  places: z.array(z.string().refine(isAdPlace, "Yer düzgün deyil")).min(1, "Ən azı bir yer seçin").transform((xs) => [...new Set(xs)]),
  startsOn: dayField,
  endsOn: dayField,
  active: z.boolean(),
};
const inOrder = (d: { startsOn: Date | null; endsOn: Date | null }) => !d.startsOn || !d.endsOn || d.startsOn <= d.endsOn;
const ORDER = { path: ["endsOn"], message: "Bitmə tarixi başlama tarixindən əvvəl ola bilməz" };
const videoAdSchema = z.object({ file: z.uuid("Video seçin"), poster: imageField, ...adFields }).refine(inOrder, ORDER)
  .transform(({ file, poster, ...rest }) => ({ ...rest, fileId: file as string | null, poster: poster || null, image: null as string | null, embed: null as string | null }));
const imageAdSchema = z.object({ image: imageField.refine((s) => s !== "", "Şəkil seçin"), ...adFields }).refine(inOrder, ORDER)
  .transform((d) => ({ ...d, fileId: null as string | null, poster: null as string | null, embed: null as string | null }));
const embedAdSchema = z.object({
  embed: z.string().transform((s, ctx) => {
    const video = parseEmbed(s);
    if (video) return video.url;
    ctx.addIssue({ code: "custom", message: s.trim() ? "Bu linkdən video tapılmadı. YouTube, TikTok, Instagram və ya Facebook videosunun tam linkini yapışdırın" : "Videonun linkini yapışdırın" });
    return z.NEVER;
  }),
  ...adFields,
}).refine(inOrder, ORDER).transform((d) => ({ ...d, embed: d.embed as string | null, fileId: null as string | null, poster: null as string | null, image: null as string | null }));
const AD_SCHEMAS = { fayl: videoAdSchema, sekil: imageAdSchema, link: embedAdSchema };

const photoSchema = z.object({ image: imageField.refine((s) => s !== "", "Şəkil seçin"), ...mediaText });

const pick = (fd: FormData, keys: string[]) => Object.fromEntries(keys.map((k) => [k, str(fd, k)]));

export const parsePersonForm = (fd: FormData) => personSchema.safeParse(pick(fd, ["name", "slug", "years", "image", "excerpt", "body", "videos"]));
export const parseRegionForm = (fd: FormData) => regionSchema.safeParse(pick(fd, ["name", "slug", "summary", "source", "image", "videos"]));
export const parseVideoForm = (fd: FormData) => (str(fd, "source") === "fayl" ? fileVideoSchema : youtubeVideoSchema)
  .safeParse({ ...pick(fd, ["link", "file", "poster", "title", "description", "place"]), pages: fd.getAll("pages").map(String) });
export const parseAdForm = (fd: FormData) => (AD_SCHEMAS[str(fd, "source") as keyof typeof AD_SCHEMAS] ?? videoAdSchema)
  .safeParse({ ...pick(fd, ["name", "link", "file", "poster", "image", "embed", "startsOn", "endsOn"]), places: fd.getAll("places").map(String), active: fd.get("active") === "on" });
export const parsePhotoForm = (fd: FormData) => photoSchema.safeParse(pick(fd, ["image", "title", "description", "place"]));
export const parseSettlementForm = (fd: FormData) => settlementSchema.safeParse(pick(fd, ["name", "slug", "summary", "body", "status", "image", "videos"]));

const PHONE_CHARS = /^[+\d\s()-]+$/;
const isPhone = (s: string) => PHONE_CHARS.test(s) && s.replace(/\D/g, "").length >= 7 && s.replace(/\D/g, "").length <= 15;
const emailField = z.string().trim().refine((s) => s === "" || z.email().safeParse(s).success, "E-poçt ünvanı düzgün deyil");

/** Empty, or a link that is stored in its full https:// form. */
const socialField = (network?: Network) => z.string().trim().max(300, "Link çox uzundur").transform((s, ctx) => {
  if (s === "") return "";
  const url = socialUrl(s, network);
  if (url) return url;
  ctx.addIssue({ code: "custom", message: network ? `${NETWORKS[network].label} linki düzgün deyil` : "Link düzgün deyil" });
  return z.NEVER;
});

const contactSchema = z.object({
  phone: z.string().trim().refine(isPhone, "Telefon nömrəsi düzgün deyil"),
  whatsapp: z.string().trim().refine((s) => s === "" || isPhone(s), "WhatsApp nömrəsi düzgün deyil"),
  email: emailField,
  address: optional(300, "Ünvan çox uzundur"),
  instagram: socialField("instagram"), facebook: socialField("facebook"), youtube: socialField("youtube"),
  tiktok: socialField("tiktok"), telegram: socialField("telegram"), otherSocial: socialField(),
});
export const parseContactForm = (fd: FormData) => contactSchema.safeParse(pick(fd, ["phone", "whatsapp", "email", "address", ...SOCIAL_KEYS]));

const submissionSchema = z.object({
  name: z.string().trim().min(1, "Adınızı yazın").max(200, "Ad çox uzundur"),
  phone: z.string().trim().refine(isPhone, "Telefon nömrəsi düzgün deyil"),
  email: emailField,
  kind: z.enum(KINDS, { message: "Material növünü seçin" }),
  place: optional(200, "Yer adı çox uzundur"),
  description: z.string().trim().min(1, "Materialı qısaca təsvir edin").max(5000, "Təsvir çox uzundur (ən çox 5000 simvol)"),
  link: z.string().trim().refine((s) => s === "" || /^https:\/\/[^\s<>"]+$/.test(s), "Link https:// ilə başlamalıdır"),
  youtube: z.string().trim().refine((s) => s === "" || youtubeId(s) !== null, MESSAGES.youtube).transform((s) => (s ? youtubeLink(youtubeId(s)!) : "")),
});
export type SubmissionInput = z.infer<typeof submissionSchema>;
export const parseSubmissionForm = (fd: FormData) =>
  submissionSchema.safeParse(pick(fd, ["name", "phone", "email", "kind", "place", "description", "link", "youtube"]));
