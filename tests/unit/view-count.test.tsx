// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ViewCount } from "@/components/ViewCount";

const fetchMock = vi.fn();
beforeEach(() => { sessionStorage.clear(); fetchMock.mockReset(); vi.stubGlobal("fetch", fetchMock); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("ViewCount", () => {
  it("counts the first opening and shows the new number", async () => {
    fetchMock.mockResolvedValue(Response.json({ views: 8 }));
    render(<ViewCount slug="goyce" initial={7} />);
    expect(await screen.findByText("8 baxış")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith("/api/views/goyce/", { method: "POST" });
  });
  it("does not count a refresh in the same tab", async () => {
    fetchMock.mockImplementation(async () => Response.json({ views: 8 }));
    render(<ViewCount slug="goyce" initial={7} />);
    await screen.findByText("8 baxış");
    cleanup();
    render(<ViewCount slug="goyce" initial={8} />);
    expect(screen.getByText("8 baxış")).toBeDefined();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it("keeps the page's number when the request fails", async () => {
    fetchMock.mockRejectedValue(new Error("network"));
    render(<ViewCount slug="goyce" initial={7} />);
    await vi.waitFor(() => expect(sessionStorage.length).toBe(0));
    expect(screen.getByText("7 baxış")).toBeDefined();
  });
});
