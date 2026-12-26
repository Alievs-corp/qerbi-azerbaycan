// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ItemVideos } from "@/components/ItemVideos";
import { VideoGrid } from "@/components/VideoGrid";

afterEach(cleanup);

const ID = "dQw4w9WgXcQ";

describe("YouTube videos on the site", () => {
  it("are links that open YouTube in a new tab, with no picture or player", () => {
    const { container } = render(<VideoGrid videos={[{ id: 1, youtubeId: ID, title: "Göyçə gölü", place: "Göyçə", description: "Sahil." }]} />);
    const link = screen.getByRole("link", { name: /Göyçə gölü.*yeni pəncərədə/ });
    expect([link.getAttribute("href"), link.getAttribute("target"), link.getAttribute("rel")]).toEqual([`https://www.youtube.com/watch?v=${ID}`, "_blank", "noopener noreferrer"]);
    expect(link.textContent).toContain("Sahil.");
    expect(container.querySelector("img, iframe, video, button")).toBeNull();
  });

  it("stand next to uploaded files, which still play in the page", () => {
    render(<VideoGrid videos={[{ id: 1, youtubeId: ID, title: "Link" }, { id: 2, src: "/videos/x/", title: "Kənd toyu" }]} />);
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Videonu oynat: Kənd toyu" })).toBeTruthy();
  });

  it("on an item's page show their address, and nothing at all when there are none", () => {
    const { container, rerender } = render(<ItemVideos videos={[ID, "aaaaaaaaaaa"]} />);
    expect(screen.getAllByRole("link").map((l) => l.textContent)).toEqual([expect.stringContaining(`youtu.be/${ID}`), expect.stringContaining("youtu.be/aaaaaaaaaaa")]);
    rerender(<ItemVideos videos={[]} />);
    expect(container.innerHTML).toBe("");
  });
});
