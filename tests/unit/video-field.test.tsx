// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { VideoField } from "@/components/admin/VideoField";

const uploadFile = vi.fn();
const capturePoster = vi.fn();
vi.mock("@/lib/upload-client", () => ({ uploadFile: (...a: unknown[]) => uploadFile(...a) }));
vi.mock("@/lib/video-poster", () => ({ capturePoster: (...a: unknown[]) => capturePoster(...a) }));
vi.mock("@/app/actions/upload", () => ({ uploadImage: vi.fn(async () => ({ url: "/uploads/p.jpg" })) }));

beforeEach(() => {
  uploadFile.mockReset().mockResolvedValue("id-1");
  capturePoster.mockReset().mockResolvedValue({ still: new Blob(["x"]), playable: true });
});
afterEach(cleanup);

const show = (initial = {}, onPending = vi.fn()) => ({ onPending, ...render(<VideoField initial={initial} errors={{}} onPending={onPending} />) });
const choose = (name: string) => fireEvent.change(screen.getByLabelText("Video faylı seç"), { target: { files: [new File(["x"], name)] } });
const value = (c: HTMLElement, name: string) => c.querySelector<HTMLInputElement>(`input[name=${name}]`)?.value;

describe("VideoField", () => {
  it("uploads a file, keeps its id and poster, and holds the form back meanwhile", async () => {
    let finish = null as unknown as (id: string) => void;
    uploadFile.mockReturnValue(new Promise((r) => (finish = r)));
    const { container, onPending } = show();
    choose("toy.mp4");
    await waitFor(() => expect(onPending).toHaveBeenLastCalledWith(true));
    finish("id-7");
    await screen.findByText("✓ Yükləndi");
    expect([value(container, "source"), value(container, "file"), value(container, "poster")]).toEqual(["fayl", "id-7", "/uploads/p.jpg"]);
    await waitFor(() => expect(onPending).toHaveBeenLastCalledWith(false));
  });

  it("refuses other files without uploading them", async () => {
    show();
    choose("ev.jpg");
    expect((await screen.findByRole("alert")).textContent).toContain("MP4, MOV, WEBM");
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it("warns about a video this browser cannot play, but takes it", async () => {
    capturePoster.mockResolvedValue({ still: null, playable: false });
    const { container } = show();
    choose("iphone.mov");
    await screen.findByText("✓ Yükləndi");
    expect(screen.getByText(/brauzer bu videonu oynada bilmir/i)).toBeTruthy();
    expect([value(container, "file"), value(container, "poster")]).toEqual(["id-1", ""]);
  });

  it("does not blame the format when only the still is missing", async () => {
    capturePoster.mockResolvedValue({ still: null, playable: true });
    show();
    choose("toy.mp4");
    await screen.findByText("✓ Yükləndi");
    expect(screen.queryByText(/oynada bilmir/i)).toBeNull();
  });

  it("starts on the YouTube link when that is what the video has", () => {
    const { container } = show({ source: "youtube", link: "https://youtu.be/aaaaaaaaaaa" });
    expect([value(container, "source"), value(container, "link")]).toEqual(["youtube", "https://youtu.be/aaaaaaaaaaa"]);
    fireEvent.click(screen.getByRole("button", { name: "Fayl yüklə" }));
    expect(value(container, "source")).toBe("fayl");
  });

  it("shows why an upload failed and lets go of the form", async () => {
    uploadFile.mockRejectedValue(new Error("Fayl yüklənmədi. Yenidən cəhd edin."));
    const { onPending } = show();
    choose("toy.mp4");
    expect((await screen.findByRole("alert")).textContent).toContain("Yenidən cəhd edin");
    await waitFor(() => expect(onPending).toHaveBeenLastCalledWith(false));
  });
});
