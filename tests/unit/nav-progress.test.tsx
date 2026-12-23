// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NavProgress } from "@/components/NavProgress";

let path = "/";
vi.mock("next/navigation", () => ({ usePathname: () => path }));
beforeEach(() => { path = "/"; });
afterEach(cleanup);

// Plain anchors on purpose: the line listens to clicks on any internal link.
/* eslint-disable @next/next/no-html-link-for-pages */
const page = <><a href="/mahallar/" onClick={(e) => e.preventDefault()}>Mahallar</a><a href="#yol">Yol</a><a href="https://example.com/x">Kənar</a><NavProgress /></>;
const bar = () => screen.queryByRole("progressbar");

describe("NavProgress", () => {
  it("shows at once on an internal link and goes when the new page is up", () => {
    const { rerender } = render(page);
    expect(bar()).toBeNull();
    fireEvent.click(screen.getByText("Mahallar"));
    expect(bar()).toBeTruthy();
    path = "/mahallar/";
    rerender(<div><NavProgress /></div>);
    expect(bar()).toBeNull();
  });

  it("stays away for in-page links, other sites and clicks that open a new tab", () => {
    render(page);
    const stay = (e: Event) => e.preventDefault();
    document.addEventListener("click", stay);
    fireEvent.click(screen.getByText("Yol"));
    fireEvent.click(screen.getByText("Kənar"));
    fireEvent.click(screen.getByText("Mahallar"), { ctrlKey: true });
    document.removeEventListener("click", stay);
    expect(bar()).toBeNull();
  });
});
