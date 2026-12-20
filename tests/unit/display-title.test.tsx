// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { DisplayTitle } from "@/components/DisplayTitle";

afterEach(cleanup);

describe("DisplayTitle", () => {
  it("uppercases with Azerbaijani rules and italicises the requested letters", () => {
    const { container } = render(<DisplayTitle text="Gələcəyə daşıyırıq" accents={[0]} />);
    const h = container.querySelector("h2")!;
    expect(h.textContent).toBe("GƏLƏCƏYƏ DAŞIYIRIQ");
    const ems = h.querySelectorAll("em");
    expect(ems).toHaveLength(1);
    expect(ems[0].textContent).toBe("G");
  });

  it("turns dotted i into İ", () => {
    const { container } = render(<DisplayTitle text="tarix" accents={[]} />);
    expect(container.textContent).toBe("TARİX");
  });

  it("by default accents the first letter of each word of 5+ letters", () => {
    const { container } = render(<DisplayTitle text="Qərbi Azərbaycanın tarixi yaddaşı" />);
    expect([...container.querySelectorAll("em")].map((e) => e.textContent)).toEqual(["Q", "A", "T", "Y"]);
  });

  it("renders as h1 when asked and keeps the plain text for screen readers", () => {
    const { container } = render(<DisplayTitle as="h1" text="Mahallar" />);
    const h = container.querySelector("h1")!;
    expect(h.getAttribute("aria-label")).toBe("Mahallar");
  });
});
