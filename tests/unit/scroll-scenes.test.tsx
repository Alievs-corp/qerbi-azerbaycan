// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ScrollScenes } from "@/components/ScrollScenes";

let textHeight = 300, calm = false, top = 0;
const names = ["Bir", "İki", "Üç"];
const show = () => render(
  <ScrollScenes scenes={names.map((n) => ({ key: n, anchor: n === "İki" ? "iki" : undefined, content: <section><div className="scene-text"><a href="#x">{n}</a></div></section> }))} />,
);

// A screen of 800 and a box of 3800: 3000 to scroll, 1000 for each scene.
beforeEach(() => {
  textHeight = 300; calm = false; top = 0;
  vi.stubGlobal("ResizeObserver", class { constructor(private cb: () => void) {} observe() { this.cb(); } disconnect() {} });
  window.matchMedia = (() => ({ matches: calm, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.classList.contains("scene-text") ? textHeight : this.classList.contains("scenes") ? 3800 : 800;
  });
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(() => ({ top }) as DOMRect);
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

const live = () => document.querySelector("[data-live]")!.textContent;
const pinned = () => document.querySelector(".scenes")!.hasAttribute("data-pinned");
const scroll = (y: number) => { top = -y; fireEvent.scroll(window); };

describe("ScrollScenes", () => {
  it("ignores a scroll that comes while the page is being left", () => {
    const listen = vi.spyOn(window, "addEventListener");
    const { unmount } = show();
    const follow = listen.mock.calls.find(([type]) => type === "scroll")![1] as () => void;
    unmount();
    expect(follow).not.toThrow();
  });

  it("changes the scene as the page scrolls, both ways", () => {
    show();
    expect([pinned(), live()]).toEqual([true, "Bir"]);
    scroll(1500);
    expect(live()).toBe("İki");
    scroll(3000);
    expect(live()).toBe("Üç");
    scroll(500);
    expect(live()).toBe("Bir");
  });

  it("goes to the scene whose link takes the focus", () => {
    show();
    fireEvent.focus(screen.getByText("Üç"));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 2500 });
  });

  it("stays ordinary sections with reduced motion or when a text does not fit, and keeps the anchor", () => {
    calm = true;
    show();
    expect(pinned()).toBe(false);
    expect(document.querySelectorAll("#iki")).toHaveLength(1);
    cleanup();
    calm = false; textHeight = 700;
    show();
    expect(pinned()).toBe(false);
  });
});
