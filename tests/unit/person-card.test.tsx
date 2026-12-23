// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { PersonCard, initials } from "@/components/PersonCard";
import type { Person } from "@/lib/types";

afterEach(cleanup);

const abbas: Person = { slug: "abbas-memmedzade", name: "Abbas Məhəmmədzadə", body: [], sourceUrl: "x" };

describe("PersonCard", () => {
  it("shows a monogram and no image or empty paragraph when the person has neither", () => {
    const { container } = render(<PersonCard person={abbas} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain("AM");
    expect([...container.querySelectorAll("p")].some((p) => p.textContent!.trim() === "")).toBe(false);
  });

  it("shows the portrait, years and excerpt when present", () => {
    const { container } = render(<PersonCard person={{ ...abbas, image: "/media/p.jpg", years: "1864 — 1919", excerpt: "Tacir ailəsində." }} />);
    expect(container.querySelector("img")!.getAttribute("src")).toBe("/media/p.jpg");
    expect(container.textContent).toContain("1864 — 1919");
    expect(container.textContent).toContain("Tacir ailəsində.");
  });
});

describe("initials", () => {
  it("uses the first letters of the first two words, Azerbaijani-uppercased", () => {
    expect(initials("Abbas Məhəmmədzadə")).toBe("AM");
    expect(initials("ismayıl")).toBe("İ");
  });
});
