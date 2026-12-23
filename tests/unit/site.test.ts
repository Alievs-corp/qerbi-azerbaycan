import { describe, expect, it } from "vitest";
import { shareImage, siteUrl } from "@/lib/site";

describe("siteUrl", () => {
  it("prefers SITE_URL, then Vercel's domain, then localhost", () => {
    expect(siteUrl({ SITE_URL: "https://a.az/", VERCEL_PROJECT_PRODUCTION_URL: "b.vercel.app" })).toBe("https://a.az");
    expect(siteUrl({ SITE_URL: "", VERCEL_PROJECT_PRODUCTION_URL: "b.vercel.app" })).toBe("https://b.vercel.app");
    expect(siteUrl({})).toBe("http://localhost:3000");
  });
});

describe("shareImage", () => {
  it("uses the page's picture, or leaves the site-wide one in place", () => {
    expect(shareImage("/media/x.jpg").openGraph?.images).toEqual(["/media/x.jpg"]);
    expect(shareImage(undefined)).toEqual({});
  });
});
