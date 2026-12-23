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
  it("moves a screenful with the arrows and dots, and goes round at the ends", () => {
    expect(screen.getAllByRole("button", { name: /^Slayd/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));
    expect([current(), screen.getByRole("list").scrollLeft]).toEqual([1, 300]);
    fireEvent.click(screen.getByRole("button", { name: "Slayd 3" }));
    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));
    expect(current()).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Əvvəlki" }));
    expect(current()).toBe(2);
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
