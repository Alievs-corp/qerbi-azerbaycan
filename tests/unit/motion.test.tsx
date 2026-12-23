// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RevealObserver } from "@/components/RevealObserver";
import { Scramble } from "@/components/Scramble";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

type Entry = { target: Element; isIntersecting: boolean; boundingClientRect: { bottom: number } };
let fire: (entries: Entry[]) => void;

function setup(reduce = false) {
  window.matchMedia = vi.fn().mockReturnValue({ matches: reduce }) as unknown as typeof window.matchMedia;
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: (entries: Entry[]) => void) { fire = cb; }
    observe() {} unobserve() {} disconnect() {}
  });
}
beforeEach(() => setup());
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("RevealObserver", () => {
  const page = <><h2 data-reveal="wipe">Tarix</h2><RevealObserver /></>;
  const shown = () => screen.getByText("Tarix").hasAttribute("data-shown");

  it("shows a block only once it scrolls into view", () => {
    render(page);
    const target = screen.getByText("Tarix");
    act(() => fire([{ target, isIntersecting: false, boundingClientRect: { bottom: 2000 } }]));
    expect(shown()).toBe(false);
    act(() => fire([{ target, isIntersecting: true, boundingClientRect: { bottom: 500 } }]));
    expect(shown()).toBe(true);
  });

  it("shows blocks that are already scrolled past", () => {
    render(page);
    act(() => fire([{ target: screen.getByText("Tarix"), isIntersecting: false, boundingClientRect: { bottom: -50 } }]));
    expect(shown()).toBe(true);
  });

  it("staggers pieces that arrive together, with a capped wait", () => {
    const { container } = render(<>{Array.from({ length: 10 }, (_, i) => <p key={i} data-reveal="rise">{i}</p>)}<RevealObserver /></>);
    const all = [...container.querySelectorAll("p")];
    act(() => fire(all.map((target) => ({ target, isIntersecting: true, boundingClientRect: { bottom: 500 } }))));
    const waits = all.map((p) => p.style.getPropertyValue("--stagger"));
    expect(waits.slice(0, 3)).toEqual(["0ms", "70ms", "140ms"]);
    expect(waits[9]).toBe("490ms");
  });

  it("shows everything at once when the browser cannot observe", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(page);
    expect(shown()).toBe(true);
  });
});

describe("Scramble", () => {
  it("always holds the real text; the moving letters are hidden from screen readers", () => {
    const { container } = render(<Scramble text="Tarixi yaddaş" />);
    expect(screen.getByText("Tarixi yaddaş")).toBeTruthy();
    expect(container.querySelector(".scr-fx")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("is finished straight away with reduced motion", () => {
    setup(true);
    const { container } = render(<Scramble text="Tarixi yaddaş" />);
    expect(container.querySelector(".scramble")!.getAttribute("data-scramble")).toBe("done");
  });
});
