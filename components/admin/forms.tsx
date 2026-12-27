import type { ReactNode } from "react";
import { AD_PLACE_GROUPS } from "@/lib/ads";
import type { VIDEO_PAGES } from "@/lib/video-pages";

export type FieldDef = {
  name: string;
  label: string;
  /** "socials" stands for all the social network links together (SOCIAL_KEYS) */
  kind?: "text" | "textarea" | "image" | "slug" | "socials" | "video" | "pages" | "ad" | "date" | "check";
  hint?: ReactNode;
  rows?: number;
  /** for kind "slug": the field it is derived from, and the public path shown in the hint */
  from?: string;
  path?: string;
  large?: boolean;
  /** for kind "pages": the choices, when they are not the pages of a video; `hint` is then plain text */
  groups?: typeof VIDEO_PAGES;
};

export const BODY_HINT = (
  <>Paraqraflar arasında boş sətir qoyun. <code>## </code> ilə başlayan sətir başlıq, <code>### </code> kiçik başlıq, <code>- </code> ilə başlayan sətirlər siyahı olur.</>
);

export const VIDEOS_FIELD: FieldDef = {
  name: "videos", label: "YouTube linkləri (istəyə görə)", kind: "textarea", rows: 3,
  hint: "Hər sətirdə bir link. Linklər bu səhifədə, mətnin altında görünür, basanda YouTube açılır. Məsələn: https://youtu.be/…",
};

export const PERSON_FIELDS: FieldDef[] = [
  { name: "name", label: "Ad, soyad", large: true },
  { name: "slug", label: "Ünvan (slug)", kind: "slug", from: "name", path: "/sexsiyyetler/" },
  { name: "years", label: "Həyat illəri (istəyə görə)", hint: "Məsələn: 1912 — 1979" },
  { name: "image", label: "Portret", kind: "image" },
  { name: "excerpt", label: "Qısa təsvir (istəyə görə)", kind: "textarea", rows: 3, hint: "Siyahıda adın altında görünür." },
  { name: "body", label: "Bioqrafiya", kind: "textarea", rows: 18, hint: BODY_HINT },
  VIDEOS_FIELD,
];

export const REGION_FIELDS: FieldDef[] = [
  { name: "name", label: "Mahalın adı", large: true },
  { name: "slug", label: "Ünvan (slug)", kind: "slug", from: "name", path: "/mahallar/" },
  { name: "image", label: "Mahalın şəkli (istəyə görə)", kind: "image" },
  { name: "summary", label: "Qısa məlumat", kind: "textarea", rows: 3 },
  { name: "source", label: "Mənbə (istəyə görə)" },
  VIDEOS_FIELD,
];

export const villageFields = (regionSlug: string): FieldDef[] => [
  { name: "name", label: "Kəndin adı", large: true },
  { name: "slug", label: "Ünvan (slug)", kind: "slug", from: "name", path: `/mahallar/${regionSlug}/` },
  { name: "image", label: "Kəndin şəkli (istəyə görə)", kind: "image" },
  { name: "summary", label: "Qısa məlumat", kind: "textarea", rows: 3 },
  { name: "body", label: "Ətraflı mətn (istəyə görə)", kind: "textarea", rows: 14, hint: <>Boş qalsa səhifədə qısa məlumat göstərilir. {BODY_HINT}</> },
  VIDEOS_FIELD,
  { name: "status", label: "Məlumatın statusu (istəyə görə)", hint: "Məsələn: Yoxlanılıb" },
];

export const VIDEO_FIELDS: FieldDef[] = [
  { name: "video", label: "Video", kind: "video" },
  { name: "pages", label: "Harada görünsün?", kind: "pages" },
  { name: "title", label: "Başlıq", large: true },
  { name: "place", label: "Yer (istəyə görə)", hint: "Məsələn: Göyçə mahalı" },
  { name: "description", label: "Qısa təsvir (istəyə görə)", kind: "textarea", rows: 3 },
];

export const AD_FIELDS: FieldDef[] = [
  { name: "name", label: "Reklamın adı", large: true, hint: "Siyahıda tanımaq üçündür. Saytda yazılmır, yalnız görmə məhdudiyyətli ziyarətçilərə oxunur." },
  { name: "ad", label: "Reklam", kind: "ad" },
  { name: "places", label: "Harada görünsün?", kind: "pages", groups: AD_PLACE_GROUPS, hint: "Reklam öz ölçüsündə, kəsilmədən görünür: dik yerdə enli reklam alçaq zolaq kimi çıxır. Yerin tam dolması üçün enli və dik yerlərə ayrı reklam əlavə edin. Bir yerdə bir neçə reklam varsa, səhifə hər açılanda onlardan biri göstərilir." },
  { name: "link", label: "Klik edəndə açılan sayt (istəyə görə)", hint: "Məsələn: https://example.com" },
  { name: "startsOn", label: "Başlama tarixi (istəyə görə)", kind: "date", hint: "Boş qalsa dərhal görünür." },
  { name: "endsOn", label: "Bitmə tarixi (istəyə görə)", kind: "date", hint: "Son gün də göstərilir. Boş qalsa müddətsizdir." },
  { name: "active", label: "Aktivdir (saytda göstər)", kind: "check" },
];

export const PHOTO_FIELDS: FieldDef[] = [
  { name: "image", label: "Şəkil", kind: "image" },
  ...VIDEO_FIELDS.filter((f) => f.kind !== "video" && f.kind !== "pages"),
];

export const CONTACT_FIELDS: FieldDef[] = [
  { name: "phone", label: "Telefon", large: true, hint: "Saytda yazdığınız kimi görünür. Məsələn: 050 123 45 67" },
  { name: "whatsapp", label: "WhatsApp nömrəsi (istəyə görə)", hint: "Boş qalsa telefon nömrəsi işlədilir." },
  { name: "email", label: "E-poçt (istəyə görə)", hint: "Boş qalsa saytda göstərilmir." },
  { name: "address", label: "Ünvan (istəyə görə)", kind: "textarea", rows: 2, hint: "Boş qalsa saytda göstərilmir." },
  { name: "socials", label: "Sosial şəbəkə linkləri", kind: "socials" },
];
