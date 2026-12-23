import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => {}, delete: () => {} }) }));

const { detectImageType, localUploadPath, saveImage, UploadError } = await import("@/lib/upload");
const { MAX_IMAGE_BYTES } = await import("@/lib/upload-rules");

const JPG = [0xff, 0xd8, 0xff, 0xe0, 0, 0x10];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0];
const WEBP = [...Buffer.from("RIFF"), 0x24, 0, 0, 0, ...Buffer.from("WEBPVP8 ")];
const bytes = (a: number[]) => new Uint8Array(a);
const file = (a: number[] | Uint8Array<ArrayBuffer>, name: string, type = "image/jpeg") => new File([a instanceof Uint8Array ? a : bytes(a)], name, { type });

describe("detectImageType", () => {
  it("recognises jpg, png and webp by their first bytes", () => {
    expect(detectImageType(bytes(JPG))).toBe("jpg");
    expect(detectImageType(bytes(PNG))).toBe("png");
    expect(detectImageType(bytes(WEBP))).toBe("webp");
  });
  it("rejects svg, scripts and too-short input whatever the name says", () => {
    expect(detectImageType(new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"/>'))).toBeNull();
    expect(detectImageType(new TextEncoder().encode("<?php system($_GET['c']); ?>"))).toBeNull();
    expect(detectImageType(bytes([0xff, 0xd8]))).toBeNull();
  });
});

describe("saveImage (local storage)", () => {
  let dir = "";
  beforeAll(async () => { dir = await mkdtemp(path.join(os.tmpdir(), "qa-upload-")); vi.stubEnv("BLOB_READ_WRITE_TOKEN", ""); });
  afterAll(async () => { await rm(dir, { recursive: true, force: true }); vi.unstubAllEnvs(); });

  it("stores by content type, not by file name, and returns its /uploads/ URL", async () => {
    const url = await saveImage(file(PNG, "foto.jpg"), { dir });
    expect(url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
    const saved = await readFile(path.join(dir, url.split("/").pop()!));
    expect([...saved]).toEqual(PNG);
  });
  it("refuses a non-image renamed to .jpg", async () => {
    await expect(saveImage(file([...Buffer.from("<?php echo 1; ?>")], "shell.jpg"), { dir }))
      .rejects.toThrow(new UploadError("Yalnız JPG, PNG və ya WEBP şəkil yükləmək olar"));
  });
  it("refuses files over the size limit", async () => {
    const big = new Uint8Array(MAX_IMAGE_BYTES + 1); big.set(JPG);
    await expect(saveImage(file(big, "big.jpg"), { dir })).rejects.toThrow(new UploadError("Şəkil 4 MB-dan böyük ola bilməz"));
  });
  it("refuses an empty file", async () => {
    await expect(saveImage(file([], "x.jpg"), { dir })).rejects.toThrow(new UploadError("Şəkil seçilməyib"));
  });
});

describe("localUploadPath", () => {
  it("resolves only names this module generates", () => {
    const ok = "0f8fad5b-d9cb-469f-a165-70867728950e.webp";
    expect(localUploadPath(ok, "/data")).toBe(path.join("/data", ok));
    for (const bad of ["../.env", "..%2F.env", "x.jpg", `${ok}.php`, "0f8fad5b-d9cb-469f-a165-70867728950e.svg"]) {
      expect(localUploadPath(bad, "/data"), bad).toBeNull();
    }
  });
});

describe("uploadImage action", () => {
  it("redirects to login and saves nothing without an admin session", async () => {
    vi.stubEnv("SESSION_SECRET", "test-secret-test-secret-test-secret-123");
    const { uploadImage } = await import("@/app/actions/upload");
    const fd = new FormData(); fd.set("file", file(JPG, "a.jpg"));
    await expect(uploadImage(fd)).rejects.toMatchObject({ digest: expect.stringContaining("/admin/giris/") });
  });
});
