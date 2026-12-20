// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { CloudEdge } from "@/components/CloudEdge";
import { PageHero } from "@/components/PageHero";
import { SectionCard } from "@/components/SectionCard";
import { Timeline } from "@/components/Timeline";

afterEach(cleanup);

describe("CloudEdge", () => {
  it("is decoration only and draws the same clouds on server and client", () => {
    const a = render(<CloudEdge />).container.innerHTML;
    cleanup();
    const { container } = render(<CloudEdge />);
    expect(container.innerHTML).toBe(a);
    expect(container.firstElementChild!.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelectorAll("span").length).toBeGreaterThan(10);
  });
});

describe("PageHero", () => {
  it("shows the small label, the title and the lead, and ends in clouds", () => {
    const { container } = render(<PageHero title="Mahallar və kəndlər" eyebrow="İrəvan xanlığı" lead="Tarixi mahallar." />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Mahallar və kəndlər");
    expect(screen.getByText("İrəvan xanlığı")).toBeTruthy();
    expect(screen.getByText("Tarixi mahallar.")).toBeTruthy();
    expect(container.querySelector("[data-clouds]")).toBeTruthy();
  });
});

describe("SectionCard", () => {
  it("is a link named after the section; the arrow is not read out", () => {
    render(<SectionCard title="Tariximiz" href="/tariximiz/" image="/a.jpg" />);
    const link = screen.getByRole("link", { name: "Tariximiz" });
    expect(link.getAttribute("href")).toMatch(/^\/tariximiz\/?$/);
    expect(link.querySelector("[aria-hidden='true']")!.textContent).toBe("→");
  });
});

describe("Timeline", () => {
  it("lists the dates in order, each linking to its article", () => {
    render(<Timeline points={[
      { year: "1747", label: "İrəvan xanlığının əsası qoyulur", articleSlug: "irevan-xanligi" },
      { year: "1828", label: "Xanlıqlar ləğv edilir", articleSlug: "x" },
    ]} />);
    const items = screen.getAllByRole("listitem");
    expect(items.map((li) => li.textContent)).toEqual(["1747İrəvan xanlığının əsası qoyulur", "1828Xanlıqlar ləğv edilir"]);
    expect(screen.getByRole("link", { name: /İrəvan xanlığının/ }).getAttribute("href")).toMatch(/^\/meqaleler\/irevan-xanligi\/?$/);
  });
});
