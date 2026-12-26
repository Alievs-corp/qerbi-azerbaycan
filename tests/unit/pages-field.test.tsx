// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { PagesField } from "@/components/admin/PagesField";
import { NAV, isGroup } from "@/lib/nav";

afterEach(cleanup);

const box = (name: string) => screen.getByRole<HTMLInputElement>("checkbox", { name });

describe("PagesField", () => {
  it("offers the home page and every page of the menu", () => {
    render(<PagesField initial="/" />);
    const menu = NAV.flatMap((i) => (isGroup(i) ? i.children : i)).map((l) => l.href);
    expect(screen.getAllByRole<HTMLInputElement>("checkbox").map((b) => b.value)).toEqual(["/", ...menu]);
  });

  it("starts with the video's pages and sends the ticked ones", () => {
    const { container } = render(<form><PagesField initial="/ /foto-video/" /></form>);
    expect([box("Ana səhifə").checked, box("Foto və video").checked, box("Tariximiz").checked]).toEqual([true, true, false]);
    fireEvent.click(box("Tariximiz"));
    fireEvent.click(box("Ana səhifə"));
    expect(new FormData(container.querySelector("form")!).getAll("pages")).toEqual(["/tariximiz/", "/foto-video/"]);
  });

  it("shows its error", () => {
    render(<PagesField initial="" error="Ən azı bir səhifə seçin" />);
    expect(screen.getByRole("alert").textContent).toBe("Ən azı bir səhifə seçin");
  });
});
