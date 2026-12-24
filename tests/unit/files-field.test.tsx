// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SubmitForm } from "@/components/SubmitForm";
import { contactInfo, DEFAULT_CONTACT } from "@/lib/contact";

const uploadFile = vi.fn();
vi.mock("@/lib/upload-client", () => ({ uploadFile: (...a: unknown[]) => uploadFile(...a) }));

beforeEach(() => void uploadFile.mockReset().mockResolvedValue("id-1"));
afterEach(cleanup);

const contact = contactInfo(DEFAULT_CONTACT);
const show = (action = vi.fn(async () => ({ ok: true }))) => (render(<SubmitForm contact={contact} action={action} />), action);
const pickKind = (kind: string) => fireEvent.change(screen.getByLabelText(/^Materialın növü/), { target: { value: kind } });
const input = () => screen.getByLabelText<HTMLInputElement>("Fayl seçin");
const choose = (...names: string[]) => fireEvent.change(input(), { target: { files: names.map((n) => new File(["x"], n)) } });

describe("files in the material form", () => {
  it("asks for videos when the kind is Video", () => {
    show();
    pickKind("Video");
    expect(input().accept).toContain(".mp4");
    expect(input().accept).not.toContain(".jpg");
    expect(screen.getByText(/MP4, MOV, WEBM \(ən çox 200 MB\)/)).toBeTruthy();
  });
  it("holds the form back while uploading, then sends the file's id with it", async () => {
    let finish = null as unknown as (id: string) => void;
    uploadFile.mockReturnValue(new Promise((r) => (finish = r)));
    const action = show();
    pickKind("Video");
    choose("toy.mp4");
    expect((await screen.findByRole<HTMLButtonElement>("button", { name: "Fayl yüklənir…" })).disabled).toBe(true);
    finish("id-7");
    fireEvent.click(await screen.findByRole("button", { name: "Materialı göndər" }));
    await waitFor(() => expect(action).toHaveBeenCalled());
    expect((action.mock.calls[0] as unknown as [unknown, FormData])[1].getAll("files")).toEqual(["id-7"]);
  });
  it("explains a file that does not fit, without uploading it", async () => {
    show();
    choose("toy.mp4");
    expect((await screen.findByRole("alert")).textContent).toContain('"Foto" növü üçün');
    expect(uploadFile).not.toHaveBeenCalled();
  });
  it("explains a mismatch after the kind is changed, and recovers when it is changed back", async () => {
    show();
    choose("ev.jpg");
    await screen.findByText("✓ Yükləndi");
    pickKind("Video");
    expect(screen.getByRole("alert").textContent).toContain('"Video" növü üçün');
    pickKind("Foto");
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("takes five files at most and lets one be removed", async () => {
    show();
    choose("1.jpg", "2.jpg", "3.jpg", "4.jpg", "5.jpg", "6.jpg");
    await waitFor(() => expect(screen.getAllByText("✓ Yükləndi")).toHaveLength(5));
    expect(screen.getByRole("alert").textContent).toContain("Ən çox 5 fayl");
    fireEvent.click(screen.getByRole("button", { name: "1.jpg faylını sil" }));
    expect(screen.getAllByText("✓ Yükləndi")).toHaveLength(4);
  });
  it("shows why an upload failed and does not block the form", async () => {
    uploadFile.mockRejectedValue(new Error("Fayl yüklənmədi. Yenidən cəhd edin."));
    show();
    choose("ev.jpg");
    await screen.findByText("Fayl yüklənmədi. Yenidən cəhd edin.");
    expect(await screen.findByRole("button", { name: "Materialı göndər" })).toBeTruthy();
  });
  it("is not offered in the contact form", () => {
    render(<SubmitForm contact={contact} action={vi.fn()} kind="Digər" />);
    expect(screen.queryByLabelText("Fayl seçin")).toBeNull();
  });
});
