// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const uploadImage = vi.fn();
vi.mock("@/app/actions/upload", () => ({ uploadImage: (fd: FormData) => uploadImage(fd) }));
const { ArticleForm } = await import("@/components/admin/ArticleForm");
const { Prose } = await import("@/components/Prose");
const { MAX_IMAGE_BYTES } = await import("@/lib/upload-rules");

afterEach(() => { cleanup(); uploadImage.mockReset(); });

const initial = { title: "T", slug: "", date: "2026-12-24", categories: ["tarix"], image: "", images: [], author: "", body: "Bir.\n\nİki.", videos: "", published: true };
const show = () => {
  const { container } = render(<ArticleForm action={vi.fn()} initial={initial} submitLabel="Saxla" />);
  return container.querySelector<HTMLTextAreaElement>("#body")!;
};
const choose = (file: File) => fireEvent.change(screen.getByLabelText("Mətnə şəkil yüklə"), { target: { files: [file] } });
const jpg = new File(["x"], "a.jpg", { type: "image/jpeg" });

describe("a photo inside the article text", () => {
  it("lands at the cursor, ready for its caption", async () => {
    uploadImage.mockResolvedValue({ url: "/uploads/a.jpg" });
    const body = show();
    body.focus();
    body.setSelectionRange(4, 4);
    choose(jpg);
    await waitFor(() => expect(body.value).toBe("Bir.\n\n![](/uploads/a.jpg)\n\nİki."));
    expect(document.activeElement).toBe(body);
    expect(body.selectionStart).toBe("Bir.\n\n![".length);
  });
  it("lands at the end when the text was not touched", async () => {
    uploadImage.mockResolvedValue({ url: "/uploads/a.jpg" });
    const body = show();
    choose(jpg);
    await waitFor(() => expect(body.value).toBe("Bir.\n\nİki.\n\n![](/uploads/a.jpg)"));
  });
  it("leaves the text alone and says why when the photo is too big", async () => {
    const body = show();
    choose(new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], "big.jpg", { type: "image/jpeg" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Şəkil 4 MB-dan böyük ola bilməz");
    expect(body.value).toBe(initial.body);
  });
  it("shows on the site in its place, with a caption only when there is one", () => {
    const { container } = render(<Prose blocks={[
      { type: "p", text: "Bir." }, { type: "img", src: "/uploads/a.jpg", text: "Göl" }, { type: "img", src: "/uploads/b.jpg", text: "" }, { type: "p", text: "İki." },
    ]} />);
    expect([...container.firstElementChild!.children].map((x) => x.tagName)).toEqual(["P", "FIGURE", "FIGURE", "P"]);
    expect([...container.querySelectorAll("img")].map((x) => x.getAttribute("src"))).toEqual(["/uploads/a.jpg", "/uploads/b.jpg"]);
    expect([...container.querySelectorAll("figcaption")].map((x) => x.textContent)).toEqual(["Göl"]);
  });
});
