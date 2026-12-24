import type { Metadata } from "next";
import { CTA, NAV, isGroup, type NavLink } from "./nav";
import { siteUrl } from "./site";
import type { Block, Region, Settlement } from "./types";

export const SITE_NAME = "Qərbi Azərbaycan";
export const SITE_DESCRIPTION = "Qərbi Azərbaycanın tarixi, mahalları, kəndləri, görkəmli şəxsiyyətləri və mədəni irsi haqqında rəqəmsal arxiv.";

/** One description per fixed page, taken from what the page itself says. */
export const DESCRIPTIONS = {
  "/": "Qərbi Azərbaycanın mahalları, kəndləri və insanları haqqında arxiv sənədləri, köhnə fotolar və ailə xatirələri bir yerdə toplanır.",
  "/tariximiz/": "İrəvan xanlığından XX əsrə qədər: tarixi dövrlər, hadisələr, şəhərlər və maarif ocaqları haqqında məqalələr.",
  "/mahallar/": "Qərbi Azərbaycanın tarixi mahalları, kəndləri və yaşayış məntəqələri: ada görə axtarış və İrəvan xanlığının mahallarının siyahısı.",
  "/sexsiyyetler/": "Elm, maarif, mətbuat, incəsənət və dövlət idarəçiliyində iz qoymuş görkəmli şəxsiyyətlərin həyat yolu.",
  "/medeni-irs/": "Teatr, mətbuat, ədəbiyyat, memarlıq və xalq yaradıcılığı: Qərbi Azərbaycanın mədəni irsi və onu yaradan insanlar.",
  "/xeriteler/": "Qərbi Azərbaycanın tarixi ərazilərini, mahallarını, şəhər və kəndlərini əks etdirən xəritələrin rəqəmsal arxivi üçün ayrılmış bölmə.",
  "/senedler/": "Qərbi Azərbaycanın mahallarına, kəndlərinə və görkəmli şəxsiyyətlərinə aid sənəd, xəritə və fotoşəkillərin arxiv bölməsi.",
  "/arasdirmalar/": "Qərbi Azərbaycanın tarixi mənbələri, kəndləri, toponimləri, şəxsiyyətləri və mədəni irsi üzrə araşdırma istiqamətləri.",
  "/foto-video/": "Qərbi Azərbaycanın tarixi görüntüləri, ailə fotoları, müsahibələr və video materiallar.",
  "/xatireler/": "Qərbi Azərbaycandan olan ailələrin həyat hekayələri, ata-babaların xatirələri və nəsildən-nəslə ötürülən məlumatlar üçün bölmə.",
  "/layihe-haqqinda/": "Qerbiazerbaycan.az layihəsi: tarixi yaddaşı qorumaq və gələcək nəsillərə çatdırmaq üçün informasiya və arxiv platforması, onun istiqamətləri.",
  "/haqqimizda/": "Qərbi Azərbaycanın irsinin qorunması üçün yaradılmış Qerbiazerbaycan.az platforması və layihə heyəti haqqında.",
  "/meqsed/": "Layihənin missiyası və əsas istiqamətləri: tarixi yaddaşı qorumaq, faktları sənədləşdirmək, irsimizi tanıtmaq.",
  "/menbeler/": "Portaldakı tarixi məlumatların mənbələri (arxiv sənədləri, kitablar, xəritələr, tədqiqatlar, xatirələr) və mənbələrə yanaşma prinsipləri.",
  "/elaqe/": "Tarixi məlumat, fotoşəkil, sənəd, xəritə və xatirələrinizi bölüşmək və layihə ilə bağlı müraciət etmək üçün əlaqə səhifəsi.",
  "/material-gonder/": "Öz kəndinizin tarixini, köhnə fotoşəkilləri, ailə xatirələrini və tarixi sənədləri bizimlə paylaşmaq üçün müraciət forması.",
  "/foto-menbeleri/": "Saytdakı mənzərə fotoşəkillərinin mənbələri: Wikimedia Commons müəllifləri və açıq lisenziyalar.",
  "/mexfilik/": "Material göndərəndə və sayta baxanda hansı məlumatların saxlanıldığı, onları kimin gördüyü və necə sildirmək olar.",
} as const;

export type PagePath = keyof typeof DESCRIPTIONS;

/** Every fixed public page, in menu order. */
export const PUBLIC_PAGES: (NavLink & { href: PagePath })[] = [
  { label: "Ana səhifə", href: "/" },
  ...NAV.flatMap((i) => (isGroup(i) ? i.children : [i])),
  CTA,
  { label: "Foto mənbələri", href: "/foto-menbeleri/" },
  { label: "Məxfilik", href: "/mexfilik/" },
] as (NavLink & { href: PagePath })[];

/** Metadata of one page with its own canonical address. */
export function pageMeta(path: string, meta: Metadata = {}): Metadata {
  return { ...meta, alternates: { canonical: siteUrl() + path } };
}

export function staticMeta(path: PagePath, title?: string): Metadata {
  return pageMeta(path, { ...(title ? { title } : {}), description: DESCRIPTIONS[path] });
}

/** Text cut at a word boundary. */
export function excerpt(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 0 ? space : max - 1).replace(/[\s,;:.—–-]+$/, "")}…`;
}

/** Description from a body, skipping photo captions and opening lines too short to describe anything (a repeated name, a rank, "1-ci hissə"). */
export function bodyDescription(body: Block[]): string {
  const blocks = body.filter((b) => b.type !== "img");
  const start = blocks.findIndex((b) => b.text.trim().length >= 60);
  return excerpt(blocks.slice(Math.max(start, 0)).map((b) => b.text).join(" "));
}

/** The settlement page shows the body, or the summary when there is none. */
const settlementText = (s: Settlement) => (s.body.length ? s.body.map((b) => b.text).join(" ") : s.summary);

export function settlementDescription(s: Settlement, regionName: string): string {
  return excerpt(`${s.name} kəndi, ${regionName} mahalı. ${settlementText(s)}`);
}

export function regionDescription(r: Region): string {
  const list = r.settlements.length
    ? ` ${r.settlements.length} kənd və yaşayış məntəqəsi: ${[...new Set(r.settlements.map((s) => s.name))].join(", ")}.`
    : "";
  return excerpt(`${r.name} mahalı. ${r.summary}${list}`);
}

export const MIN_WORDS = 50;

/** A region or village page with too little of its own text to be worth indexing. Page metadata, sitemap and llms.txt all ask here. */
export function isThin(page: Region | Settlement): boolean {
  if ("settlements" in page && page.settlements.length) return false;
  const text = "body" in page ? settlementText(page) : page.summary;
  return text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length < MIN_WORDS;
}

export const indexing = (page: Region | Settlement): Metadata => (isThin(page) ? { robots: { index: false, follow: true } } : {});
