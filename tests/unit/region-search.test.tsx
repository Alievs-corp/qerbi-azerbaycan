// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { RegionSearch } from "@/components/RegionSearch";

afterEach(cleanup);

const items = [
  { name: "Göyçə", href: "/mahallar/goyce/", summary: "Mahal", kind: "mahal" as const },
  { name: "Cil", href: "/mahallar/goyce/cil/", summary: "Kənd", kind: "kənd" as const },
];

const type = (v: string) => fireEvent.change(screen.getByRole("searchbox"), { target: { value: v } });

describe("RegionSearch", () => {
  it("shows nothing until the user types", () => {
    render(<RegionSearch items={items} />);
    expect(screen.queryByRole("link")).toBeNull();
  });
  it("matches without Azerbaijani letters", () => {
    render(<RegionSearch items={items} />);
    type("goyce");
    expect(screen.getByRole("link", { name: /Göyçə/ })).toBeTruthy();
  });
  it("matches in capitals", () => {
    render(<RegionSearch items={items} />);
    type("GÖYÇƏ");
    expect(screen.getByRole("link", { name: /Göyçə/ })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Cil/ })).toBeNull();
  });
  it("says when nothing matches", () => {
    render(<RegionSearch items={items} />);
    type("zzz");
    expect(screen.getByText("Heç nə tapılmadı")).toBeTruthy();
  });
});
