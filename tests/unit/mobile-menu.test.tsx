// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MobileMenu } from "@/components/MobileMenu";
import { contactInfo, DEFAULT_CONTACT } from "@/lib/contact";

let path = "/";
vi.mock("next/navigation", () => ({ usePathname: () => path }));

beforeEach(() => {
  path = "/";
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  Element.prototype.scrollIntoView = () => {};
  HTMLDialogElement.prototype.close = function () { this.open = false; };
});
afterEach(cleanup);

const contact = contactInfo(DEFAULT_CONTACT);
const openMenu = () => {
  const view = render(<MobileMenu contact={contact} />);
  fireEvent.click(screen.getByRole("button", { name: "Menyu" }));
  return view;
};
const group = (name: string) => screen.getByRole("button", { name });
const expanded = (name: string) => group(name).getAttribute("aria-expanded");

describe("MobileMenu", () => {
  it("starts with the main sections and both groups closed", () => {
    openMenu();
    expect(screen.getAllByRole("listitem")).toHaveLength(7);
    expect([expanded("Arxiv"), expanded("Layihə")]).toEqual(["false", "false"]);
    expect(screen.queryByRole("link", { name: "Xatirələr" })).toBeNull();
  });

  it("opens one group at a time", () => {
    openMenu();
    fireEvent.click(group("Arxiv"));
    expect(screen.getByRole("link", { name: "Xatirələr" }).getAttribute("href")).toMatch(/^\/xatireler/);
    fireEvent.click(group("Layihə"));
    expect([expanded("Arxiv"), expanded("Layihə")]).toEqual(["false", "true"]);
    fireEvent.click(group("Layihə"));
    expect(expanded("Layihə")).toBe("false");
  });

  it("marks the page being viewed and opens the group it is in", () => {
    path = "/foto-video/";
    openMenu();
    expect(expanded("Arxiv")).toBe("true");
    expect(screen.getByRole("link", { current: "page" }).textContent).toContain("Foto və video");
  });

  it("marks the section on its inner pages, and only that one", () => {
    path = "/mahallar/goyce/";
    openMenu();
    expect(screen.getAllByRole("link", { current: "page" }).map((l) => l.getAttribute("href"))).toEqual([expect.stringMatching(/^\/mahallar/)]);
  });

  it("always offers sending material and calling", () => {
    openMenu();
    expect(screen.getByRole("link", { name: "Material göndər" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /^Zəng et/ }).getAttribute("href")).toBe(`tel:${contact.tel}`);
  });

  it("closes with the button, with a link, and when the page changes under it", () => {
    const { container, rerender } = openMenu();
    const dialog = container.querySelector("dialog")!;
    fireEvent.click(screen.getByRole("button", { name: "Bağla" }));
    expect(dialog.open).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Menyu" }));
    fireEvent.click(screen.getByRole("link", { name: /Ana səhifə/ }));
    expect(dialog.open).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "Menyu" }));
    path = "/tariximiz/";
    rerender(<MobileMenu contact={contact} />);
    expect(dialog.open).toBe(false);
  });
});
