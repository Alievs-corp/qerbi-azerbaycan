// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NavGroup } from "@/components/NavGroup";

afterEach(cleanup);

function setup() {
  render(<NavGroup label="Arxiv" className="" links={[{ label: "Xatirələr", href: "/xatireler/" }]} />);
  const button = screen.getByRole("button", { name: "Arxiv" });
  return { button, box: button.parentElement!, open: () => button.getAttribute("aria-expanded") === "true" };
}
// jsdom has no PointerEvent with pointerType, so it is set by hand.
const pointer = (el: Element, type: "pointerover" | "pointerout") => {
  const e = new MouseEvent(type, { bubbles: true, relatedTarget: document.body });
  Object.defineProperty(e, "pointerType", { value: "mouse" });
  fireEvent(el, e);
};

describe("NavGroup", () => {
  it("closes when the mouse leaves, even after a click", () => {
    const { button, box, open } = setup();
    pointer(box, "pointerover");
    expect(open()).toBe(true);
    button.focus();
    fireEvent.click(button, { detail: 1 });
    expect(open()).toBe(true);
    pointer(box, "pointerout");
    expect(open()).toBe(false);
  });
  it("toggles from the keyboard and closes on Escape", () => {
    const { button, open } = setup();
    fireEvent.click(button, { detail: 0 });
    expect(open()).toBe(true);
    fireEvent.keyDown(button, { key: "Escape" });
    expect(open()).toBe(false);
  });
});
