// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const uploadImage = vi.fn();
vi.mock("@/app/actions/upload", () => ({ uploadImage: (fd: FormData) => uploadImage(fd) }));
const { ImageField } = await import("@/components/admin/ImageField");
const { MAX_IMAGE_BYTES } = await import("@/lib/upload-rules");

afterEach(() => { cleanup(); uploadImage.mockReset(); });

const hidden = (c: HTMLElement) => c.querySelector<HTMLInputElement>("input[type=hidden][name=image]")!;
const choose = (f: File) => fireEvent.change(screen.getByLabelText("Şəkil yüklə"), { target: { files: [f] } });

describe("ImageField", () => {
  it("keeps the current image and lets the admin remove it", () => {
    const { container } = render(<ImageField name="image" defaultValue="/media/a.jpg" />);
    expect(hidden(container).value).toBe("/media/a.jpg");
    expect(container.querySelector("img")!.getAttribute("src")).toBe("/media/a.jpg");
    fireEvent.click(screen.getByRole("button", { name: "Şəkli sil" }));
    expect(hidden(container).value).toBe("");
  });
  it("uploads the chosen file and stores the returned URL", async () => {
    uploadImage.mockResolvedValue({ url: "/uploads/new.jpg" });
    const { container } = render(<ImageField name="image" />);
    choose(new File([new Uint8Array([0xff, 0xd8, 0xff])], "a.jpg", { type: "image/jpeg" }));
    await waitFor(() => expect(hidden(container).value).toBe("/uploads/new.jpg"));
    expect((uploadImage.mock.calls[0][0] as FormData).get("file")).toBeInstanceOf(File);
  });
  it("shows the server's error and keeps the old value", async () => {
    uploadImage.mockResolvedValue({ error: "Yalnız JPG, PNG və ya WEBP şəkil yükləmək olar" });
    const { container } = render(<ImageField name="image" defaultValue="/media/a.jpg" />);
    choose(new File(["x"], "a.gif", { type: "image/gif" }));
    expect(await screen.findByRole("alert")).toHaveProperty("textContent", "Yalnız JPG, PNG və ya WEBP şəkil yükləmək olar");
    expect(hidden(container).value).toBe("/media/a.jpg");
  });
  it("tells the form while a photo is on its way, and explains a failed upload", async () => {
    uploadImage.mockRejectedValue(new Error("network"));
    const onPending = vi.fn();
    render(<ImageField name="image" onPending={onPending} />);
    choose(new File(["x"], "a.jpg", { type: "image/jpeg" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Şəkil yüklənmədi. Yenidən cəhd edin.");
    await waitFor(() => expect(onPending.mock.calls.map((c) => c[0])).toEqual([false, true, false]));
  });
  it("rejects a too-large file before sending it", () => {
    render(<ImageField name="image" />);
    choose(new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], "big.jpg", { type: "image/jpeg" }));
    expect(screen.getByRole("alert").textContent).toBe("Şəkil 4 MB-dan böyük ola bilməz");
    expect(uploadImage).not.toHaveBeenCalled();
  });
});
