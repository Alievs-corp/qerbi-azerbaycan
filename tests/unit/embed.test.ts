import { afterEach, describe, expect, it, vi } from "vitest";
import { fullLink, parseEmbed, playerSrc } from "@/lib/embed";

afterEach(() => vi.unstubAllGlobals());

describe("parseEmbed", () => {
  it.each([
    ["https://youtu.be/dQw4w9WgXcQ?si=abc", "youtube", "https://www.youtube.com/watch?v=dQw4w9WgXcQ", false],
    ["youtube.com/shorts/dQw4w9WgXcQ", "youtube", "https://www.youtube.com/shorts/dQw4w9WgXcQ", true],
    ["https://www.tiktok.com/@scout2015/video/6718335390845095173?is_from_webapp=1", "tiktok", "https://www.tiktok.com/@scout2015/video/6718335390845095173", true],
    ["https://www.instagram.com/reel/C1a_b-2cd3E/?igsh=x", "instagram", "https://www.instagram.com/p/C1a_b-2cd3E/", true],
    ["https://www.instagram.com/some.user/p/C1a_b-2cd3E/", "instagram", "https://www.instagram.com/p/C1a_b-2cd3E/", true],
    ["https://www.facebook.com/watch/?v=10153231379946729", "facebook", "https://www.facebook.com/watch/?v=10153231379946729", false],
    ["https://m.facebook.com/facebook/videos/some-title/10153231379946729/", "facebook", "https://www.facebook.com/facebook/videos/10153231379946729/", false],
    ["https://www.facebook.com/reel/1234567890", "facebook", "https://www.facebook.com/reel/1234567890", true],
  ])("knows %s", (link, network, url, upright) => {
    expect(parseEmbed(link)).toMatchObject({ network, url, upright });
    // What is stored is understood again.
    expect(parseEmbed(url)?.url).toBe(url);
  });

  it.each(["", "salam", "https://vimeo.com/1", "https://www.tiktok.com/@ad", "https://www.instagram.com/ad/", "https://eviltiktok.com/@a/video/6718335390845095173",
    "https://www.facebook.com/facebook", "javascript:alert(1)"])("refuses %s", (link) => expect(parseEmbed(link)).toBeNull());
});

it("the player starts silently by itself only when asked to", () => {
  const yt = parseEmbed("https://youtu.be/dQw4w9WgXcQ")!;
  expect(playerSrc(yt, true)).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ\?autoplay=1&mute=1&loop=1&playlist=dQw4w9WgXcQ&controls=0/);
  expect(playerSrc(yt, false)).toContain("autoplay=0&");
  expect(playerSrc(parseEmbed("https://www.tiktok.com/@a/video/6718335390845095173")!, true)).toContain("/player/v1/6718335390845095173?autoplay=1&loop=1");
  expect(playerSrc(parseEmbed("https://www.instagram.com/reel/C1a_b-2cd3E/")!, false)).toBe("https://www.instagram.com/p/C1a_b-2cd3E/embed/");
  expect(playerSrc(parseEmbed("https://www.facebook.com/watch/?v=10153231379946729")!, false)).toContain("href=https%3A%2F%2Fwww.facebook.com%2Fwatch%2F%3Fv%3D10153231379946729");
});

describe("fullLink", () => {
  const redirects = (map: Record<string, string>) => {
    const ask = vi.fn(async (url: URL) => new Response(null, map[url.href] ? { status: 302, headers: { location: map[url.href] } } : { status: 200 }));
    vi.stubGlobal("fetch", ask);
    return ask;
  };

  it("follows a phone's short link to the video", async () => {
    redirects({ "https://vm.tiktok.com/ZMabc/": "https://www.tiktok.com/@a/video/6718335390845095173?_r=1" });
    expect(parseEmbed(await fullLink("https://vm.tiktok.com/ZMabc/"))?.url).toBe("https://www.tiktok.com/@a/video/6718335390845095173");
  });

  it("asks nobody about other links, and never leaves the networks", async () => {
    const ask = redirects({ "https://vm.tiktok.com/x/": "http://169.254.169.254/latest" });
    expect(await fullLink("https://example.com/a")).toBe("https://example.com/a");
    expect(ask).not.toHaveBeenCalled();
    expect(await fullLink("https://vm.tiktok.com/x/")).toBe("https://vm.tiktok.com/x/");
    expect(ask).toHaveBeenCalledTimes(1);
  });

  it("gives the link back when the network does not answer", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("timeout"); }));
    expect(await fullLink("https://fb.watch/abc/")).toBe("https://fb.watch/abc/");
  });
});
