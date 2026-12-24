import { describe, expect, it } from "vitest";
import { acceptFor, allowedTypes, checkFile, partCount, partLength, PART_BYTES, typeFromName } from "@/lib/file-rules";
import { detectFileType } from "@/lib/file-type";
import { KINDS } from "@/lib/submission-rules";

const MB = 1024 * 1024;
const text = (s: string) => new Uint8Array(Buffer.from(s, "latin1"));
const ftyp = (brand: string) => text(`\0\0\0\x18ftyp${brand}\0\0\0\0`);

describe("file rules", () => {
  it("offers Video as a kind and takes only videos for it", () => {
    expect(KINDS).toContain("Video");
    expect(allowedTypes("Video")).toEqual(["mp4", "mov", "webm"]);
    expect(acceptFor("Video")).toBe("video/mp4,.mp4,video/quicktime,.mov,video/webm,.webm");
  });
  it("reads the type from the name, whatever its case", () => {
    expect(["a.MP4", "b.jpeg", "c.HEIF", "d.exe", "mp4"].map(typeFromName)).toEqual(["mp4", "jpg", "heic", null, null]);
  });
  it("explains what is wrong with a file", () => {
    expect(checkFile("Video", { name: "toy.mp4", size: 200 * MB })).toBeNull();
    expect(checkFile("Video", { name: "toy.mp4", size: 200 * MB + 1 })).toContain("200 MB");
    expect(checkFile("Foto", { name: "ev.jpg", size: 20 * MB + 1 })).toContain("20 MB");
    expect(checkFile("Foto", { name: "toy.mp4", size: 5 })).toContain("Foto");
    expect(checkFile("Digər", { name: "toy.mp4", size: 5 })).toBeNull();
    expect(checkFile("Digər", { name: "virus.exe", size: 5 })).not.toBeNull();
    expect(checkFile("Digər", { name: "bos.pdf", size: 0 })).toContain("boşdur");
  });
  it("splits a file into parts, the last one shorter", () => {
    expect(partCount(PART_BYTES)).toBe(1);
    expect(partCount(PART_BYTES + 1)).toBe(2);
    expect(partLength(PART_BYTES + 1, 1)).toBe(PART_BYTES);
    expect(partLength(PART_BYTES + 1, 2)).toBe(1);
  });
});

describe("detectFileType", () => {
  it("knows each accepted format by its bytes", () => {
    expect(detectFileType(ftyp("isom"), "a.mp4")).toBe("mp4");
    expect(detectFileType(ftyp("qt  "), "a.mov")).toBe("mov");
    expect(detectFileType(ftyp("heic"), "a.heic")).toBe("heic");
    expect(detectFileType(text("\x1a\x45\xdf\xa3....webm"), "a.webm")).toBe("webm");
    expect(detectFileType(text("%PDF-1.7"), "a.pdf")).toBe("pdf");
    expect(detectFileType(text("\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1"), "a.doc")).toBe("doc");
    expect(detectFileType(text("PK\x03\x04....word/document.xml"), "a.docx")).toBe("docx");
    expect(detectFileType(text("\xff\xd8\xff"), "a.png")).toBe("jpg");
  });
  it("refuses other files under an accepted name", () => {
    expect(detectFileType(text("MZ program"), "a.mp4")).toBeNull();
    expect(detectFileType(text("PK\x03\x04 zip"), "a.docx")).toBeNull();
    expect(detectFileType(ftyp("avif"), "a.mp4")).toBeNull();
    expect(detectFileType(text("<html>"), "a.pdf")).toBeNull();
  });
});
