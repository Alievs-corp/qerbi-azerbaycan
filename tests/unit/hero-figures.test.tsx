// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroFigures } from "@/components/HeroFigures";

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({ matches: reduce && q.includes("reduce"), media: q })) as unknown as typeof window.matchMedia;
}
const shown = (c: HTMLElement) => [...c.querySelectorAll("[data-figure]")].map((e) => e.textContent);
const figures = <HeroFigures regions={16} people={41} from={1578} to={1928} timelineId="tarixin-yolu" />;

describe("HeroFigures", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => { cleanup(); vi.useRealTimers(); });

  it("counts up from zero, and from the first year to the last, then stops on the real figures", () => {
    mockReducedMotion(false);
    const { container } = render(figures);
    act(() => void vi.advanceTimersByTime(40));
    const early = shown(container);
    expect(Number(early[1])).toBeLessThan(16);
    expect(Number(early[2])).toBeLessThan(41);
    expect(early[0]).toMatch(/^1578 — 1[5-8]\d\d$/);
    act(() => void vi.advanceTimersByTime(3000));
    expect(shown(container)).toEqual(["1578 — 1928", "16", "41"]);
  });

  it("shows the real figures at once when the visitor prefers reduced motion", () => {
    mockReducedMotion(true);
    const { container } = render(figures);
    act(() => void vi.advanceTimersByTime(20));
    expect(shown(container)).toEqual(["1578 — 1928", "16", "41"]);
  });

  it("links every figure, and names it with the real number even while it counts", () => {
    mockReducedMotion(false);
    render(figures);
    const href = (name: string) => screen.getByRole("link", { name }).getAttribute("href")!.replace(/\/$/, "");
    expect(href("Mahallar: 16")).toBe("/mahallar");
    expect(href("Şəxsiyyətlər: 41")).toBe("/sexsiyyetler");
    expect(href("Tarixin yolu: 1578 — 1928")).toBe("#tarixin-yolu");
  });

  it("glides to the timeline on click", () => {
    mockReducedMotion(false);
    const target = document.createElement("section");
    target.id = "tarixin-yolu";
    target.scrollIntoView = vi.fn();
    document.body.append(target);
    render(figures);
    fireEvent.click(screen.getByRole("link", { name: /^Tarixin yolu/ }));
    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth" });
    target.remove();
  });
});
