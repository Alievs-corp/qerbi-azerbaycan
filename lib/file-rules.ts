// Files attached to a submission. Shared by the public form and the server.
import type { Kind } from "./submission-rules";

const MB = 1024 * 1024;
export const MAX_FILES = 5;
/** Files travel in parts: S3 wants at least 5 MB for every part but the last. */
export const PART_BYTES = 8 * MB;

const TYPES = {
  jpg: { group: "image", mime: "image/jpeg", exts: ["jpg", "jpeg"] },
  png: { group: "image", mime: "image/png", exts: ["png"] },
  webp: { group: "image", mime: "image/webp", exts: ["webp"] },
  heic: { group: "image", mime: "image/heic", exts: ["heic", "heif"] },
  mp4: { group: "video", mime: "video/mp4", exts: ["mp4"] },
  mov: { group: "video", mime: "video/quicktime", exts: ["mov"] },
  webm: { group: "video", mime: "video/webm", exts: ["webm"] },
  pdf: { group: "document", mime: "application/pdf", exts: ["pdf"] },
  doc: { group: "document", mime: "application/msword", exts: ["doc"] },
  docx: { group: "document", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", exts: ["docx"] },
} as const;
export type FileType = keyof typeof TYPES;
type Group = (typeof TYPES)[FileType]["group"];

const ALL = Object.keys(TYPES) as FileType[];
const GROUPS: Record<Kind, Group[]> = {
  Foto: ["image"],
  Video: ["video"],
  Sənəd: ["document", "image"],
  Xatirə: ["image", "video", "document"],
  Araşdırma: ["document", "image"],
  Xəritə: ["document", "image"],
  Digər: ["image", "video", "document"],
};
const LABELS: Record<Group, string> = { image: "JPG, PNG, WEBP, HEIC", video: "MP4, MOV, WEBM", document: "PDF, DOC, DOCX" };

export const FILE_MESSAGES = {
  empty: "Fayl boşdur",
  badType: "Bu fayl növü qəbul edilmir",
  tooMany: `Ən çox ${MAX_FILES} fayl əlavə etmək olar`,
  failed: "Fayl yüklənmədi. Yenidən cəhd edin.",
  missing: "Fayl tapılmadı. Onu silib yenidən yükləyin.",
  tooOften: "Çox fayl yükləndi. Bir saat sonra yenidən cəhd edin.",
  full: "Hazırda fayl qəbul edilmir. Materialın linkini yazın və ya sonra cəhd edin.",
} as const;

export const groupOf = (t: FileType): Group => TYPES[t].group;
export const mimeOf = (t: FileType): string => TYPES[t].mime;
export const allowedTypes = (kind: Kind): FileType[] => ALL.filter((t) => GROUPS[kind].includes(groupOf(t)));
export const acceptFor = (kind: Kind): string => allowedTypes(kind).flatMap((t) => [mimeOf(t), ...TYPES[t].exts.map((e) => `.${e}`)]).join(",");

const maxMb = (g: Group) => (g === "video" ? 200 : 20);
export const maxBytes = (t: FileType): number => maxMb(groupOf(t)) * MB;

/** "MP4, MOV, WEBM (ən çox 200 MB)" */
export const limitsFor = (kind: Kind): string => GROUPS[kind].map((g) => `${LABELS[g]} (ən çox ${maxMb(g)} MB)`).join("; ");

export function typeFromName(name: string): FileType | null {
  const ext = /\.([^.]+)$/.exec(name)?.[1].toLowerCase();
  return ALL.find((t) => (TYPES[t].exts as readonly string[]).includes(ext ?? "")) ?? null;
}

/** What is wrong with the size, or null. */
export function checkSize(type: FileType, size: number): string | null {
  if (size <= 0) return FILE_MESSAGES.empty;
  return size > maxBytes(type) ? `Fayl ${maxBytes(type) / MB} MB-dan böyük ola bilməz` : null;
}

export const checkKind = (kind: Kind, type: FileType): string | null =>
  allowedTypes(kind).includes(type) ? null : `"${kind}" növü üçün yalnız bu fayllar olar: ${GROUPS[kind].map((g) => LABELS[g]).join(", ")}`;

/** What is wrong with a chosen file, or null. The server checks the bytes as well. */
export function checkFile(kind: Kind, file: { name: string; size: number }): string | null {
  const type = typeFromName(file.name);
  if (!type) return FILE_MESSAGES.badType;
  return checkKind(kind, type) ?? checkSize(type, file.size);
}

export const partCount = (size: number) => Math.ceil(size / PART_BYTES);
/** Length of part `n` (from 1). */
export const partLength = (size: number, n: number) => Math.min(PART_BYTES, size - (n - 1) * PART_BYTES);

export const formatSize = (bytes: number) => (bytes < MB ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / MB).toFixed(1)} MB`);
