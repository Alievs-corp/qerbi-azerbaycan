// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PageHero } from "@/components/PageHero";
import { SectionCard } from "@/components/SectionCard";
import { SECTION_TONE, TONES } from "@/lib/tones";

afterEach(cleanup);

describe("PageHero", () => {
  it("marks the page with its section colour", () => {
    const { container } = render(<PageHero title="Mahallar və kəndlər" tone="gol" />);
    expect(container.querySelector("header")!.getAttribute("data-page-tone")).toBe("gol");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mahallar və kəndlər");
  });
  it("defaults to pomegranate", () => {
    const { container } = render(<PageHero title="Haqqımızda" />);
    expect(container.querySelector("header")!.getAttribute("data-page-tone")).toBe("nar");
  });
});

describe("SectionCard", () => {
  it("links to the section in its colour, without a number", () => {
    render(<SectionCard title="Tariximiz" text="Tarixi dövrlər" href="/tariximiz/" image="/a.jpg" tone="nar" />);
    const link = screen.getByRole("link");
    expect(link.getAttribute("data-tone")).toBe("nar");
    expect(link.getAttribute("href")).toMatch(/^\/tariximiz\/?$/);
    expect(link.textContent).not.toMatch(/\d/);
  });
});

describe("section colours", () => {
  it("give every main section a known colour", () => {
    for (const href of ["/tariximiz/", "/mahallar/", "/sexsiyyetler/", "/medeni-irs/", "/xeriteler/"]) {
      expect(TONES).toContain(SECTION_TONE[href]);
    }
  });
});
