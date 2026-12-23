// @vitest-environment jsdom
import { act, fireEvent } from "@testing-library/react";
import type { ReactElement } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminForm } from "@/components/admin/AdminForm";
import { ArticleForm } from "@/components/admin/ArticleForm";
import { RegionSearch } from "@/components/RegionSearch";
import { SubmitForm } from "@/components/SubmitForm";
import { contactInfo, DEFAULT_CONTACT } from "@/lib/contact";

vi.mock("@/app/actions/upload", () => ({ uploadImage: vi.fn() }));

let root: Root;
let box: HTMLElement;
afterEach(() => { act(() => root.unmount()); box.remove(); });

type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const $ = <T extends Element = Control>(selector: string) => box.querySelector(selector) as T;

/** The server's page is on screen, the visitor types, and only then does the script arrive. */
async function arriveLate(page: ReactElement, type: () => void) {
  box = document.body.appendChild(document.createElement("div"));
  box.innerHTML = renderToString(page);
  type();
  await act(async () => { root = hydrateRoot(box, page); });
}

describe("text typed before the page has finished loading", () => {
  it("stays in the public form when the next field is filled in", async () => {
    await arriveLate(<SubmitForm action={vi.fn()} contact={contactInfo(DEFAULT_CONTACT)} />, () => {
      $("[name=name]").value = "Aysel";
      $("[name=kind]").value = "Sənəd";
    });
    fireEvent.change($("[name=phone]"), { target: { value: "050 123 45 67" } });
    expect([$("[name=name]").value, $("[name=kind]").value, $("[name=phone]").value]).toEqual(["Aysel", "Sənəd", "050 123 45 67"]);
    expect(decodeURIComponent($<HTMLAnchorElement>("a[href*='wa.me']").href)).toContain("Ad: Aysel");
  });

  it("stays in the panel's forms", async () => {
    const fields = [{ name: "phone", label: "Telefon" }, { name: "address", label: "Ünvan", kind: "textarea" as const }, { name: "email", label: "E-poçt" }];
    await arriveLate(<AdminForm fields={fields} initial={{ phone: "1", address: "", email: "" }} action={vi.fn()} submitLabel="Saxla" cancelHref="/admin/" />, () => {
      $("[name=phone]").value = "2";
      $("[name=address]").value = "Bakı\nNümunə küçəsi";
    });
    fireEvent.change($("[name=email]"), { target: { value: "a@b.az" } });
    expect([$("[name=phone]").value, $("[name=address]").value, $("[name=email]").value]).toEqual(["2", "Bakı\nNümunə küçəsi", "a@b.az"]);
  });

  it("stays in the article form, ticks included", async () => {
    await arriveLate(<ArticleForm action={vi.fn()} submitLabel="Yarat" />, () => {
      $("[name=title]").value = "Göyçə";
      $<HTMLInputElement>("[value=medeni-irs]").checked = true;
      $<HTMLInputElement>("[name=published]").checked = false;
    });
    fireEvent.change($("[name=author]"), { target: { value: "Aysel" } });
    expect($("[name=title]").value).toBe("Göyçə");
    expect([$<HTMLInputElement>("[value=tarix]").checked, $<HTMLInputElement>("[value=medeni-irs]").checked, $<HTMLInputElement>("[name=published]").checked]).toEqual([true, true, false]);
  });

  it("is searched for at once", async () => {
    await arriveLate(<RegionSearch items={[{ name: "Göyçə", href: "/mahallar/goyce/", summary: "", kind: "mahal" }]} />, () => { $("input").value = "goyce"; });
    expect($("a").textContent).toContain("Göyçə");
  });
});
