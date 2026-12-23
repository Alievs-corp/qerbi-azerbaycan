import { afterEach, describe, expect, it, vi } from "vitest";
import { withBase } from "@/lib/base";

describe("withBase", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("prefixes root-relative paths with the base path", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/qerbi-azerbaycan");
    expect(withBase("/media/a.jpg")).toBe("/qerbi-azerbaycan/media/a.jpg");
  });

  it("leaves absolute URLs untouched", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/qerbi-azerbaycan");
    expect(withBase("https://x.y/a")).toBe("https://x.y/a");
  });

  it("returns the path as-is when no base path is set", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "");
    expect(withBase("/a")).toBe("/a");
  });
});

describe("withBase edge cases", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("leaves protocol-relative URLs untouched", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/qerbi-azerbaycan");
    expect(withBase("//cdn.example/x.jpg")).toBe("//cdn.example/x.jpg");
  });
});
