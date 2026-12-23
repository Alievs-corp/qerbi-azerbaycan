// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DisplayTitle } from "@/components/DisplayTitle";
import { Letters } from "@/components/Letters";

afterEach(cleanup);

describe("Letters", () => {
  it("is read out as plain text, and is in the page once", () => {
    render(<DisplayTitle text="Tarixin yolu" />);
    expect(screen.getByRole("heading", { name: "Tarixin yolu" }).textContent).toBe("Tarixin yolu");
  });

  it("keeps words whole and numbers the letters across them", () => {
    const { container } = render(<Letters text="Şərur İl" />);
    expect([...container.querySelectorAll(".ltr-word")].map((w) => w.textContent)).toEqual(["Şərur", "İl"]);
    expect([...container.querySelectorAll<HTMLElement>(".ltr")].map((l) => l.style.getPropertyValue("--c"))).toEqual(["0", "1", "2", "3", "4", "5", "6"]);
  });
});
