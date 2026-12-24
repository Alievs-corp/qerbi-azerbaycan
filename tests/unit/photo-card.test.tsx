// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PhotoCard } from "@/components/PhotoCard";

afterEach(cleanup);

const photo = { id: 1, image: "/uploads/a.jpg", title: "Göyçə gölü", description: "Sahildən görünüş.", place: "Göyçə" };

describe("PhotoCard", () => {
  it("opens the photo in full in a new tab", () => {
    render(<PhotoCard photo={photo} />);
    const link = screen.getByRole("link", { name: "Göyçə gölü: fotonu böyüt (yeni pəncərədə açılır)" });
    expect(link.getAttribute("href")).toBe("/uploads/a.jpg");
    expect(link.getAttribute("target")).toBe("_blank");
  });

  it("shows the place and description only when there are any", () => {
    const { container, rerender } = render(<PhotoCard photo={photo} />);
    expect(container.querySelectorAll("p")).toHaveLength(2);
    rerender(<PhotoCard photo={{ id: 1, image: photo.image, title: photo.title }} />);
    expect(container.querySelectorAll("p")).toHaveLength(0);
  });
});
