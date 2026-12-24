import "server-only";
import { type FileType, typeFromName } from "./file-rules";
import { detectImageType } from "./upload";

const HEIC = ["heic", "heix", "heim", "heis", "hevc", "hevx", "mif1", "msf1"];
/** Same container as MP4, but not video. */
const NOT_VIDEO = ["avif", "avis", "M4A ", "M4B ", "crx "];

/** Decides the type from the file's first part. The name only separates Word files from others in the same container. */
export function detectFileType(bytes: Uint8Array, name: string): FileType | null {
  const image = detectImageType(bytes);
  if (image) return image;
  const b = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const at = (from: number, to: number) => b.toString("latin1", from, to);
  const box = at(4, 8);
  if (box === "ftyp") {
    const brand = at(8, 12);
    if (HEIC.includes(brand)) return "heic";
    if (NOT_VIDEO.includes(brand)) return null;
    return brand === "qt  " ? "mov" : "mp4";
  }
  // Older QuickTime files start without "ftyp".
  if (["moov", "mdat", "wide"].includes(box)) return "mov";
  if (at(0, 4) === "\x1a\x45\xdf\xa3") return at(0, 4096).includes("webm") ? "webm" : null;
  if (at(0, 5) === "%PDF-") return "pdf";
  if (at(0, 8) === "\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1") return typeFromName(name) === "doc" ? "doc" : null;
  if (at(0, 4) === "PK\x03\x04") return typeFromName(name) === "docx" && b.includes("word/") ? "docx" : null;
  return null;
}
