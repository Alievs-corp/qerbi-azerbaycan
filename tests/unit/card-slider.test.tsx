// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CardSlider } from "@/components/CardSlider";

const scrollTo = vi.fn(function (this: HTMLElement, o: ScrollToOptions) { this.scrollLeft = o.left!; fireEvent.scroll(this); });
const size = (name: string, value: number) => vi.spyOn(HTMLElement.prototype, name as "offsetWidth", "get").mockReturnValue(value);

// Nine cards of 100, three in view: three pages, 0, 300 and 600.
beforeEach(() => {
  vi.useFakeTimers();
  size("offsetWidth", 100);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(300);
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(900);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({ top: 0, bottom: 200 } as DOMRect);
  HTMLElement.prototype.scrollTo = scrollTo as unknown as typeof HTMLElement.prototype.scrollTo;
  render(<CardSlider label="Bölmələr">{Array.from({ length: 9 }, (_, i) => <a key={i} href="#x">{i}</a>)}</CardSlider>);
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); scrollTo.mockClear(); });

const current = () => screen.getAllByRole("button", { name: /^Slayd/ }).findIndex((b) => b.getAttribute("aria-current") === "true");
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe("CardSlider", () => {
  it("moves a screenful with the arrows and dots", () => {
    expect(screen.getAllByRole("button", { name: /^Slayd/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));
    expect([current(), screen.getByRole("list").scrollLeft]).toEqual([1, 300]);
    fireEvent.click(screen.getByRole("button", { name: "Slayd 3" }));
    expect(current()).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "Əvvəlki" }));
    expect([current(), screen.getByRole("list").scrollLeft]).toEqual([1, 300]);
  });

  it("draws both arrows alike, one the mirror of the other", () => {
    const [prev, next] = ["Əvvəlki", "Növbəti"].map((name) => screen.getByRole("button", { name }).querySelector("svg")!);
    expect(prev.innerHTML).toBe(next.innerHTML);
    expect([prev, next].map((s) => s.classList.contains("size-5"))).toEqual([true, true]);
    expect([prev, next].map((s) => s.classList.contains("-scale-x-100"))).toEqual([true, false]);
  });

  it("never moves against the arrow: each one stops at its own end", () => {
    const [prev, next] = ["Əvvəlki", "Növbəti"].map((name) => screen.getByRole("button", { name }));
    const off = () => [prev, next].map((b) => b.getAttribute("aria-disabled"));
    expect(off()).toEqual(["true", "false"]);
    fireEvent.click(prev);
    expect(screen.getByRole("list").scrollLeft).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Slayd 3" }));
    expect(off()).toEqual(["false", "true"]);
    fireEvent.click(next);
    expect(screen.getByRole("list").scrollLeft).toBe(600);
  });

  it("goes back a whole screenful from a short last page", () => {
    vi.spyOn(Element.prototype, "scrollWidth", "get").mockReturnValue(640);
    fireEvent(window, new Event("resize"));
    fireEvent.click(screen.getByRole("button", { name: "Slayd 3" }));
    expect(screen.getByRole("list").scrollLeft).toBe(340);
    fireEvent.click(screen.getByRole("button", { name: "Əvvəlki" }));
    expect(screen.getByRole("list").scrollLeft).toBe(40);
  });

  it("lets the left arrow finish a small swipe", () => {
    const row = screen.getByRole("list");
    row.scrollLeft = 100;
    fireEvent.scroll(row);
    const prev = screen.getByRole("button", { name: "Əvvəlki" });
    expect([current(), prev.getAttribute("aria-disabled")]).toEqual([0, "false"]);
    fireEvent.click(prev);
    expect([row.scrollLeft, prev.getAttribute("aria-disabled")]).toEqual([0, "true"]);
  });

  it("still goes round by itself", () => {
    wait(5000);
    wait(5000);
    expect(current()).toBe(2);
    wait(5000);
    expect(current()).toBe(0);
  });

  it("moves by itself, waits under the mouse, and stops once used", () => {
    wait(5000);
    expect(current()).toBe(1);
    fireEvent.mouseEnter(screen.getByRole("group"));
    wait(20000);
    expect(current()).toBe(1);
    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));
    fireEvent.mouseLeave(screen.getByRole("group"));
    wait(20000);
    expect(current()).toBe(2);
  });
});
