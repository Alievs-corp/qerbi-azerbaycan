// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminForm } from "@/components/admin/AdminForm";
import { CONTACT_FIELDS } from "@/components/admin/forms";
import { NO_SOCIALS, SOCIAL_KEYS } from "@/lib/social";
import type { FormState } from "@/lib/validation";

afterEach(cleanup);

const show = (socials = {}, action = vi.fn(async (): Promise<FormState> => ({}))) =>
  render(<AdminForm fields={CONTACT_FIELDS} initial={{ phone: "050 123 45 67", ...NO_SOCIALS, ...socials }} action={action} submitLabel="Saxla" cancelHref="/admin/" />).container;
const inputs = (c: HTMLElement) => SOCIAL_KEYS.filter((k) => c.querySelector(`input[name=${k}]`));
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const ADD = "Sosial şəbəkə linki əlavə et";

describe("social links in the contact form", () => {
  it("shows inputs only for the links that are saved", () => {
    expect(inputs(show())).toEqual([]);
    cleanup();
    expect(inputs(show({ youtube: "https://youtube.com/@q" }))).toEqual(["youtube"]);
  });

  it("offers the networks on click and adds the chosen one, ready to type in", () => {
    const c = show();
    expect(screen.queryByRole("button", { name: "Telegram" })).toBeNull();
    click(ADD);
    click("Telegram");
    expect(inputs(c)).toEqual(["telegram"]);
    expect(document.activeElement).toBe(screen.getByLabelText("Telegram"));
    click(ADD);
    expect(screen.queryByRole("button", { name: "Telegram" })).toBeNull();
    expect(screen.getByRole("button", { name: "Facebook" })).toBeTruthy();
  });

  it("removes a link, and offers it again empty", () => {
    const c = show({ instagram: "https://instagram.com/q" });
    click("Instagram linkini sil");
    expect(inputs(c)).toEqual([]);
    click(ADD);
    click("Instagram");
    expect(screen.getByLabelText<HTMLInputElement>("Instagram").value).toBe("");
  });

  it("has no add button once every network is in use", () => {
    show(Object.fromEntries(SOCIAL_KEYS.map((k) => [k, "https://a.az/q"])));
    expect(screen.queryByRole("button", { name: ADD })).toBeNull();
  });

  it("keeps the typed link and shows its error when saving fails", async () => {
    show({}, vi.fn(async () => ({ errors: { tiktok: "TikTok linki düzgün deyil" } })));
    click(ADD);
    click("TikTok");
    fireEvent.change(screen.getByLabelText("TikTok"), { target: { value: "səhv" } });
    click("Saxla");
    expect((await screen.findByRole("alert")).textContent).toBe("TikTok linki düzgün deyil");
    expect(screen.getByLabelText<HTMLInputElement>("TikTok").value).toBe("səhv");
  });
});
