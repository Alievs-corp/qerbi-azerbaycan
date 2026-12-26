// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { SubmitForm } from "@/components/SubmitForm";
import { contactInfo, DEFAULT_CONTACT } from "@/lib/contact";

afterEach(cleanup);

const contact = contactInfo(DEFAULT_CONTACT);

const fill = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("SubmitForm", () => {
  it("sends the fields and thanks the sender", async () => {
    const action = vi.fn(async () => ({ ok: true }));
    render(<SubmitForm contact={contact} action={action} />);
    fill(/^Adınız/, "Aysel");
    fill(/^Telefon/, "050 123 45 67");
    fill(/^Material haqqında/, "Babamın evinin fotosu");
    fireEvent.click(screen.getByRole("button", { name: "Materialı göndər" }));
    await screen.findByText("Materialınız göndərildi. Redaksiya yoxladıqdan sonra sizinlə əlaqə saxlayacaq.");
    const fd = (action.mock.calls[0] as unknown as [unknown, FormData])[1];
    expect([fd.get("name"), fd.get("phone"), fd.get("kind"), fd.get("website")]).toEqual(["Aysel", "050 123 45 67", "Foto", ""]);
  });

  it("shows each field's error next to it and keeps what was typed", async () => {
    const action = vi.fn(async () => ({ errors: { phone: "Telefon nömrəsi düzgün deyil" } }));
    render(<SubmitForm contact={contact} action={action} />);
    fill(/^Adınız/, "Aysel");
    fill(/^Telefon/, "abc");
    fill(/^Material haqqında/, "Foto");
    fireEvent.click(screen.getByRole("button", { name: "Materialı göndər" }));
    await screen.findByText("Telefon nömrəsi düzgün deyil");
    await waitFor(() => expect((screen.getByLabelText(/^Adınız/) as HTMLInputElement).value).toBe("Aysel"));
    expect(screen.getByLabelText(/^Telefon/).getAttribute("aria-invalid")).toBe("true");
  });

  it("takes a YouTube link and keeps it when it is refused", async () => {
    const action = vi.fn(async () => ({ errors: { youtube: "YouTube linki düzgün deyil" } }));
    render(<SubmitForm contact={contact} action={action} />);
    fill(/^YouTube linki/, "https://vimeo.com/1");
    fireEvent.click(screen.getByRole("button", { name: "Materialı göndər" }));
    await screen.findByText("YouTube linki düzgün deyil");
    expect((action.mock.calls[0] as unknown as [unknown, FormData])[1].get("youtube")).toBe("https://vimeo.com/1");
    expect((screen.getByLabelText(/^YouTube linki/) as HTMLInputElement).value).toBe("https://vimeo.com/1");
  });

  it("offers WhatsApp with what has been typed so far", () => {
    render(<SubmitForm contact={contact} action={vi.fn()} />);
    fill(/^Adınız/, "Aysel");
    const href = screen.getByRole("link", { name: /WhatsApp/ }).getAttribute("href")!;
    expect(href).toMatch(/^https:\/\/wa\.me\/994502282931\?text=/);
    expect(decodeURIComponent(href)).toContain("Ad: Aysel");
  });

  it("says what the details are for and links to the privacy page without leaving the form", () => {
    render(<SubmitForm contact={contact} action={vi.fn()} />);
    const link = screen.getByRole("link", { name: /Məxfilik/ });
    expect([link.getAttribute("href"), link.getAttribute("target")]).toEqual(["/mexfilik/", "_blank"]);
  });

  it("can be fixed to one kind, without the kind menu", async () => {
    const action = vi.fn(async () => ({ ok: true }));
    render(<SubmitForm contact={contact} action={action} kind="Digər" />);
    expect(screen.queryByLabelText(/^Materialın növü/)).toBeNull();
    fill(/^Adınız/, "A"); fill(/^Telefon/, "0501234567"); fill(/^Müraciətiniz/, "Sual");
    fireEvent.click(screen.getByRole("button", { name: "Materialı göndər" }));
    await waitFor(() => expect(action).toHaveBeenCalled());
    expect((action.mock.calls[0] as unknown as [unknown, FormData])[1].get("kind")).toBe("Digər");
  });
});
