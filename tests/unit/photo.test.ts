import { afterEach, describe, expect, it, vi } from "vitest";
import { photo } from "@/lib/photo";

describe("photo", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("offers smaller copies of the site's own photos and keeps the original as the fallback", () => {
    for (const src of ["/media/a.jpg", "/uploads/b.png"]) {
      const p = photo(src, "50vw");
      expect(p).toMatchObject({ src, sizes: "50vw" });
      expect(p.srcSet).toContain(`url=${encodeURIComponent(src)}&w=640&q=75 640w`);
    }
  });

  it("sets srcSet before src, so a browser never starts on the original first", () => {
    const keys = Object.keys(photo("/media/a.jpg", "50vw"));
    expect(keys.indexOf("srcSet")).toBeLessThan(keys.indexOf("src"));
  });

  it("leaves photos from elsewhere as they are", () => {
    for (const src of ["https://i.ytimg.com/vi/x/hqdefault.jpg", "https://x.public.blob.vercel-storage.com/uploads/a.jpg", "/a.jpg"]) {
      expect(photo(src, "50vw")).toEqual({ src });
    }
  });
});
