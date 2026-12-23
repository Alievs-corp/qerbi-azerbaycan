// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { ArticleCard, formatDate } from "@/components/ArticleCard";
import type { Article } from "@/lib/types";

afterEach(cleanup);

const base: Article = {
  slug: "irevan-xanligi", title: "İrəvan xanlığı", date: "2026-12-10", categories: ["tarix"],
  body: [{ type: "p", text: "Mətn" }], sourceUrl: "https://example.test",
};

describe("ArticleCard", () => {
  it("renders a placeholder panel and no <img> when the article has no image", () => {
    const { container } = render(<ArticleCard article={base} />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).toContain("İrəvan xanlığı");
    expect(container.textContent).toContain("10.12.2026");
  });

  it("links to the article page and shows the image when present", () => {
    const { container } = render(<ArticleCard article={{ ...base, image: "/media/a.jpg" }} />);
    expect(container.querySelector("a")!.getAttribute("href")).toMatch(/^\/meqaleler\/irevan-xanligi\/?$/);
    expect(container.querySelector("img")!.getAttribute("src")).toBe("/media/a.jpg");
  });
});

describe("formatDate", () => {
  it("formats ISO dates as DD.MM.YYYY and leaves empty dates empty", () => {
    expect(formatDate("2026-12-09")).toBe("09.12.2026");
    expect(formatDate("")).toBe("");
  });
});
