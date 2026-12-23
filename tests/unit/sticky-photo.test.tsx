// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StickyPhoto } from "@/components/StickyPhoto";

afterEach(() => vi.unstubAllGlobals());

describe("StickyPhoto", () => {
  it("measures its height so the photo can be centred", () => {
    vi.stubGlobal("ResizeObserver", class { constructor(private cb: () => void) {} observe() { this.cb(); } disconnect() {} });
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(300);
    const { container } = render(<StickyPhoto title="El yeridi"><img alt="" src="/a.jpg" /></StickyPhoto>);
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--h")).toBe("300px");
    vi.restoreAllMocks();
  });

  it("falls back to sitting under the header when it cannot measure", () => {
    vi.stubGlobal("ResizeObserver", undefined);
    const { container } = render(<StickyPhoto title="El yeridi"><img alt="" src="/a.jpg" /></StickyPhoto>);
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--h")).toBe("100dvh");
  });
});
