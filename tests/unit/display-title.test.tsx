// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { DisplayTitle } from "@/components/DisplayTitle";

afterEach(cleanup);

describe("DisplayTitle", () => {
  it("shows the text as written: no forced capitals, no italic letters", () => {
    const { container } = render(<DisplayTitle text="Qərbi Azərbaycanın tarixi yaddaşı" />);
    const h = container.querySelector("h2")!;
    expect(h.textContent).toBe("Qərbi Azərbaycanın tarixi yaddaşı");
    expect(h.querySelectorAll("em")).toHaveLength(0);
  });

  it("renders as h1 when asked", () => {
    const { container } = render(<DisplayTitle as="h1" text="Mahallar" />);
    expect(container.querySelector("h1")!.textContent).toBe("Mahallar");
  });
});
