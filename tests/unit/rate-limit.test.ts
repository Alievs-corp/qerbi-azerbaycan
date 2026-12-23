import { afterEach, describe, expect, it, vi } from "vitest";
import { clearLimit, rateLimit } from "@/lib/rate-limit";

afterEach(() => vi.useRealTimers());

describe("rateLimit", () => {
  it("allows `limit` hits per window, then blocks, then allows again", () => {
    vi.useFakeTimers();
    const key = "login:1.2.3.4";
    for (let i = 0; i < 5; i++) expect(rateLimit(key, 5, 900_000)).toBe(true);
    expect(rateLimit(key, 5, 900_000)).toBe(false);
    vi.advanceTimersByTime(900_001);
    expect(rateLimit(key, 5, 900_000)).toBe(true);
  });
  it("starts over once cleared", () => {
    for (let i = 0; i < 6; i++) rateLimit("c", 5, 1000);
    clearLimit("c");
    expect(rateLimit("c", 5, 1000)).toBe(true);
  });
  it("counts keys separately", () => {
    for (let i = 0; i < 5; i++) rateLimit("a", 5, 1000);
    expect(rateLimit("a", 5, 1000)).toBe(false);
    expect(rateLimit("b", 5, 1000)).toBe(true);
  });
});
