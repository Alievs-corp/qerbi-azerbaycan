// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { PeopleStrip, stripPeople } from "@/components/PeopleStrip";
import { RegionShowcase } from "@/components/RegionShowcase";
import credits from "@/content/credits.json";
import regionsJson from "@/content/regions.json";
import { REGION_PHOTOS, showcaseRegions } from "@/lib/showcase";
import type { Person, Region } from "@/lib/types";

afterEach(cleanup);

function mockReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduce && q.includes("reduce"), media: q, addEventListener: vi.fn(), removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

describe("HeroSlideshow", () => {
  const images = ["/a.jpg", "/b.jpg", "/c.jpg"];
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const visible = (c: HTMLElement) => c.querySelector("img[data-active='true']")?.getAttribute("src");

  it("starts on the first photo and moves to the next one every interval, looping", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroSlideshow images={images} interval={7000} />);
    expect(visible(container)).toBe("/a.jpg");
    act(() => void vi.advanceTimersByTime(7000));
    expect(visible(container)).toBe("/b.jpg");
    act(() => void vi.advanceTimersByTime(14000));
    expect(visible(container)).toBe("/a.jpg");
  });

  it("stays on the first photo when the visitor prefers reduced motion", () => {
    mockReducedMotion(true);
    const { container } = render(<HeroSlideshow images={images} interval={7000} />);
    act(() => void vi.advanceTimersByTime(30000));
    expect(visible(container)).toBe("/a.jpg");
  });

  it("with numbers, shows a button per photo that switches to it and marks the current one", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroSlideshow images={images} interval={7000} numbered />);
    expect(screen.getByRole("button", { name: "Foto 1" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Foto 3" }));
    expect(visible(container)).toBe("/c.jpg");
    expect(screen.getByRole("button", { name: "Foto 3" }).getAttribute("aria-pressed")).toBe("true");
    act(() => void vi.advanceTimersByTime(7000));
    expect(visible(container)).toBe("/a.jpg");
  });

  it("is decorative: every image has empty alt text", () => {
    mockReducedMotion(false);
    const { container } = render(<HeroSlideshow images={images} />);
    for (const img of container.querySelectorAll("img")) expect(img.getAttribute("alt")).toBe("");
  });
});

const person = (slug: string, image?: string): Person => ({ slug, name: slug.toUpperCase(), years: "1900 — 1980", image, body: [], sourceUrl: "" });

describe("PeopleStrip", () => {
  it("keeps only people with a portrait", () => {
    expect(stripPeople([person("a", "/a.jpg"), person("b"), person("c", "/c.jpg")]).map((p) => p.slug)).toEqual(["a", "c"]);
  });

  it("links each portrait once for keyboard and screen readers; the loop copy is hidden", () => {
    mockReducedMotion(false);
    render(<PeopleStrip people={[person("a", "/a.jpg"), person("c", "/c.jpg")]} />);
    const links = screen.getAllByRole("link", { name: /^(A|C)/ });
    // next/link drops the trailing slash in tests (no trailingSlash config here)
    expect(links.map((l) => l.getAttribute("href")!.replace(/\/$/, ""))).toEqual(["/sexsiyyetler/a", "/sexsiyyetler/c"]);
    const copy = document.querySelector("[data-copy='true']")!;
    expect(copy.getAttribute("aria-hidden")).toBe("true");
    for (const a of copy.querySelectorAll("a")) expect(a.getAttribute("tabindex")).toBe("-1");
  });
});

const region = (slug: string, name: string, n: number, summary = "İrəvan xanlığının tarixi mahallarından biri."): Region =>
  ({ slug, name, summary, settlements: Array.from({ length: n }, (_, i) => ({ slug: `k${i}`, name: `K${i}`, summary: "", body: [], sourceUrl: "" })), sourceUrl: "" });

describe("RegionShowcase", () => {
  const regions = [region("abaran", "Abaran", 0), region("derecicek", "Dərəçiçək", 0), region("derecicek-2", "Dərəçiçək", 0, "Kənd haqqında"), region("goyce", "Göyçə", 87)];

  it("shows each region name once, with its village count when there are villages", () => {
    const items = showcaseRegions(regions);
    expect(items.map((r) => r.name)).toEqual(["Abaran", "Dərəçiçək", "Göyçə"]);
    expect(items.find((r) => r.name === "Göyçə")!.note).toBe("87 kənd");
    expect(items.find((r) => r.name === "Abaran")!.note).toBe("İrəvan xanlığının tarixi mahallarından biri.");
  });

  it("gives each region its own photo: the one set in the admin first, then the built-in one", () => {
    const [abaran, goyce, unknown] = showcaseRegions([{ ...region("abaran", "Abaran", 0), image: "/uploads/a.jpg" }, region("goyce", "Göyçə", 1), region("yeni", "Yeni", 0)]);
    expect(abaran.image).toBe("/uploads/a.jpg");
    expect(goyce.image).toBe("/media/landscapes/goyce.jpg");
    expect(unknown.image).toMatch(/^\/media\/landscapes\//);
  });

  it("has a different, credited photo on disk for every region", () => {
    const all = Object.values(REGION_PHOTOS);
    expect(Object.keys(REGION_PHOTOS).sort()).toEqual(regionsJson.map((r) => r.slug).filter((s) => !/-\d+$/.test(s)).sort());
    expect(new Set(all).size).toBe(all.length);
    for (const src of all) {
      expect(existsSync(`public${src}`), src).toBe(true);
      expect(credits.some((c) => c.file === src), src).toBe(true);
    }
  });

  it("changes the background photo and the note when a region is hovered or focused", () => {
    const own = showcaseRegions(regions).map((r) => ({ ...r, image: `/${r.slug}.jpg` }));
    const { container } = render(<RegionShowcase regions={own} />);
    const active = () => container.querySelector("img[data-active='true']")?.getAttribute("src");
    expect(active()).toBe("/abaran.jpg");
    expect(container.querySelectorAll("img")).toHaveLength(1);
    fireEvent.mouseEnter(screen.getByRole("link", { name: "Dərəçiçək" }));
    expect(active()).toBe("/derecicek.jpg");
    fireEvent.focus(screen.getByRole("link", { name: "Göyçə" }));
    expect(active()).toBe("/goyce.jpg");
    expect(screen.getByText("87 kənd")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Göyçə" }).getAttribute("href")).toMatch(/^\/mahallar\/goyce\/?$/);
  });
});
