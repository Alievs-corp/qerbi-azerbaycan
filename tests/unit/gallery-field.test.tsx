// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const uploadImage = vi.fn();
vi.mock("@/app/actions/upload", () => ({ uploadImage: (fd: FormData) => uploadImage(fd) }));
const { GalleryField } = await import("@/components/admin/GalleryField");
const { MAX_GALLERY_IMAGES, MAX_IMAGE_BYTES } = await import("@/lib/upload-rules");

afterEach(() => { cleanup(); uploadImage.mockReset(); });

const stored = (c: HTMLElement) => [...c.querySelectorAll<HTMLInputElement>("input[type=hidden][name=images]")].map((i) => i.value);
const jpg = (name: string) => new File(["x"], name, { type: "image/jpeg" });
const choose = (...files: File[]) => fireEvent.change(screen.getByLabelText("Əlavə şəkillər yüklə"), { target: { files } });

describe("GalleryField", () => {
  it("uploads several photos at once, in the order chosen, after those already there", async () => {
    uploadImage.mockImplementation(async (fd: FormData) => ({ url: `/uploads/${(fd.get("file") as File).name}` }));
    const { container } = render(<GalleryField name="images" defaultValue={["/media/a.jpg"]} />);
    choose(jpg("b.jpg"), jpg("c.jpg"));
    await waitFor(() => expect(stored(container)).toEqual(["/media/a.jpg", "/uploads/b.jpg", "/uploads/c.jpg"]));
  });
  it("removes one photo and leaves the others", () => {
    const { container } = render(<GalleryField name="images" defaultValue={["/media/a.jpg", "/media/b.jpg"]} />);
    fireEvent.click(screen.getByRole("button", { name: "1-ci əlavə şəkli sil" }));
    expect(stored(container)).toEqual(["/media/b.jpg"]);
  });
  it("keeps the good photos and names the one that failed", async () => {
    uploadImage.mockResolvedValue({ url: "/uploads/ok.jpg" });
    const { container } = render(<GalleryField name="images" />);
    choose(new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], "big.jpg", { type: "image/jpeg" }), jpg("ok.jpg"));
    await waitFor(() => expect(stored(container)).toEqual(["/uploads/ok.jpg"]));
    expect((await screen.findByRole("alert")).textContent).toBe("big.jpg: Şəkil 4 MB-dan böyük ola bilməz");
  });
  it("refuses more photos than an article may have", () => {
    render(<GalleryField name="images" defaultValue={Array.from({ length: MAX_GALLERY_IMAGES }, (_, i) => `/media/${i}.jpg`)} />);
    choose(jpg("one-more.jpg"));
    expect(screen.getByRole("alert").textContent).toBe("Ən çox 20 əlavə şəkil ola bilər");
    expect(uploadImage).not.toHaveBeenCalled();
  });
});
