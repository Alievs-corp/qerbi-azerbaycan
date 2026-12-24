// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { VideoCard } from "@/components/VideoCard";

afterEach(cleanup);

const video = { id: 1, youtubeId: "dQw4w9WgXcQ", title: "Göyçə gölü", description: "Sahildən görüntülər.", place: "Göyçə" };

describe("VideoCard", () => {
  it("loads the player only after a click", () => {
    const { container } = render(<VideoCard video={video} />);
    expect(container.querySelector("iframe")).toBeNull();
    expect(container.querySelector("img")!.getAttribute("src")).toBe("https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Videonu oynat: Göyçə gölü" }));
    const player = screen.getByTitle("Göyçə gölü");
    expect(player.getAttribute("src")).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0");
    expect(document.activeElement).toBe(player);
  });

  it("plays an uploaded file in the page, and offers it for download when the browser cannot play it", () => {
    const { container } = render(<VideoCard video={{ id: 2, src: "/videos/x/", poster: "/uploads/a.jpg", title: "Kənd toyu" }} />);
    expect(container.querySelector("img")!.getAttribute("src")).toBe("/uploads/a.jpg");
    expect(container.querySelector("video")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Videonu oynat: Kənd toyu" }));
    const player = container.querySelector("video")!;
    expect(player.getAttribute("src")).toBe("/videos/x/");
    expect(document.activeElement).toBe(player);
    fireEvent.error(player);
    expect(screen.getByRole("link", { name: "Videonu yüklə" }).getAttribute("href")).toBe("/videos/x/?download");
  });

  it("shows the place and description only when there are any", () => {
    const { container, rerender } = render(<VideoCard video={video} />);
    expect(container.textContent).toContain("Sahildən görüntülər.");
    expect(container.querySelectorAll("p")).toHaveLength(2);
    rerender(<VideoCard video={{ id: 1, youtubeId: video.youtubeId, title: video.title }} />);
    expect(container.querySelectorAll("p")).toHaveLength(0);
  });
});
