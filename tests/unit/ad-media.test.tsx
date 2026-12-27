// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AdMedia } from "@/components/AdMedia";

let onScreen: (visible: boolean) => void;
let calm = false;
const play = vi.fn(function (this: HTMLVideoElement) { fireEvent.play(this); return Promise.resolve(); });
const pause = vi.fn(function (this: HTMLVideoElement) { fireEvent.pause(this); });

beforeEach(() => {
  calm = false;
  play.mockClear();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(cb: (e: { isIntersecting: boolean }[]) => void) { onScreen = (isIntersecting) => act(() => cb([{ isIntersecting }])); }
    observe() {}
    disconnect() {}
  });
  vi.stubGlobal("matchMedia", () => ({ matches: calm }));
  Object.assign(HTMLMediaElement.prototype, { play, pause });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const video = { id: 1, name: "Çay evi", src: "/videos/x/", poster: "/uploads/p.jpg" };
const button = (name: RegExp) => screen.queryByRole("button", { name });

describe("AdMedia", () => {
  it("marks the ad and opens its link in a new tab", () => {
    render(<AdMedia shape="wide" ad={{ id: 1, name: "Çay evi", image: "/uploads/a.jpg", link: "https://example.com/" }} />);
    expect(screen.getByText("Reklam")).toBeTruthy();
    expect(screen.getByAltText("Çay evi").getAttribute("src")).toBe("/uploads/a.jpg");
    const link = screen.getByRole("link", { name: /Çay evi/ });
    expect([link.getAttribute("href"), link.getAttribute("target"), link.getAttribute("rel")]).toEqual(["https://example.com/", "_blank", "noopener noreferrer sponsored"]);
  });

  it("has no link when none is given", () => {
    render(<AdMedia shape="tall" ad={video} />);
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("plays silently while on screen, and stays stopped once stopped", () => {
    render(<AdMedia shape="wide" ad={video} />);
    expect(play).not.toHaveBeenCalled();
    onScreen(true);
    expect(screen.getByLabelText<HTMLVideoElement>("Çay evi").muted).toBe(true);
    fireEvent.click(button(/dayandır/)!);
    onScreen(false);
    onScreen(true);
    expect(play).toHaveBeenCalledTimes(1);
    fireEvent.click(button(/oynat/)!);
    expect(button(/dayandır/)).toBeTruthy();
  });

  it("waits for the button when less motion is asked for", () => {
    calm = true;
    render(<AdMedia shape="wide" ad={video} />);
    onScreen(true);
    expect(play).not.toHaveBeenCalled();
    fireEvent.click(button(/oynat/)!);
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("offers to play when the browser refuses to start it", async () => {
    play.mockImplementationOnce(() => Promise.reject(new Error("NotAllowedError")));
    render(<AdMedia shape="wide" ad={video} />);
    onScreen(true);
    await act(async () => {});
    expect(button(/oynat/)).toBeTruthy();
  });

  it("loads a social network's player only on screen, with the ad's link under it", () => {
    const { container } = render(<AdMedia shape="tall" ad={{ id: 1, name: "Çay evi", embed: "https://www.tiktok.com/@a/video/6718335390845095173", link: "https://example.com/" }} />);
    const frame = () => container.querySelector("iframe");
    expect(frame()).toBeNull();
    onScreen(true);
    expect(frame()?.src).toContain("https://www.tiktok.com/player/v1/6718335390845095173?autoplay=1");
    expect(screen.getByRole("link", { name: /Ətraflı: Çay evi/ }).getAttribute("href")).toBe("https://example.com/");
    fireEvent.click(button(/dayandır/)!);
    expect(frame()).toBeNull();
    fireEvent.click(button(/oynat/)!);
    expect(frame()).toBeTruthy();
  });

  it("leaves starting to the visitor when less motion is asked for", () => {
    calm = true;
    const { container } = render(<AdMedia shape="wide" ad={{ id: 1, name: "Çay evi", embed: "https://youtu.be/dQw4w9WgXcQ" }} />);
    onScreen(true);
    expect(container.querySelector("iframe")?.src).toMatch(/autoplay=0&.*controls=1/);
  });

  it("drops the button when the video cannot be played", () => {
    render(<AdMedia shape="wide" ad={video} />);
    fireEvent.error(screen.getByLabelText("Çay evi"));
    expect(screen.queryByRole("button")).toBeNull();
  });
});
