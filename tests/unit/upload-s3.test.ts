import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => {}, delete: () => {} }) }));

const stored = new Map<string, Uint8Array>();
vi.mock("@/lib/s3", () => ({
  s3Bucket: () => process.env.S3_BUCKET || "",
  putUpload: async (name: string, body: Uint8Array) => void stored.set(name, body),
  getUpload: async (name: string) => stored.get(name) ?? null,
}));

const { saveImage } = await import("@/lib/upload");
const { GET } = await import("@/app/uploads/[name]/route");

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]);
const get = (name: string) => GET(new Request("http://localhost/uploads/" + name), { params: Promise.resolve({ name }) });

describe("uploads in an S3 bucket", () => {
  beforeAll(() => { vi.stubEnv("S3_BUCKET", "test-bucket"); vi.stubEnv("BLOB_READ_WRITE_TOKEN", ""); });
  afterAll(() => vi.unstubAllEnvs());

  it("stores the image in the bucket and serves it from /uploads/", async () => {
    const url = await saveImage(new File([PNG], "foto.png", { type: "image/png" }));
    expect(url).toMatch(/^\/uploads\/[0-9a-f-]{36}\.png$/);
    const res = await get(url.split("/").pop()!);
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toBe("image/png");
    expect([...new Uint8Array(await res.arrayBuffer())]).toEqual([...PNG]);
  });
  it("answers 404 for a missing object and for a name it could not have made", async () => {
    expect((await get("00000000-0000-0000-0000-000000000000.png")).status).toBe(404);
    expect((await get("../secret.png")).status).toBe(404);
  });
});
