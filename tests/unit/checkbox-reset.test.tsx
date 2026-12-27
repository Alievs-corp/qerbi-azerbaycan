// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/app/actions/upload", () => ({ uploadImage: vi.fn() }));
const { AdminForm } = await import("@/components/admin/AdminForm");
const { ArticleForm } = await import("@/components/admin/ArticleForm");
const { AD_FIELDS } = await import("@/components/admin/forms");

afterEach(cleanup);

const box = (value: string) => document.querySelector<HTMLInputElement>(`input[type=checkbox][value="${value}"]`)!;
const named = (name: string) => document.querySelector<HTMLInputElement>(`input[type=checkbox][name="${name}"]`)!;
const save = async () => {
  await act(async () => { fireEvent.submit(document.querySelector("form")!); });
  expect(screen.getByRole("alert").textContent).toBe("Olmadı");
};
const refuse = async () => ({ errors: { form: "Olmadı" } });

// React empties a form after its action, and does not put ticks back by itself.
it("a refused ad keeps its ticks as they were", async () => {
  render(<AdminForm fields={AD_FIELDS} initial={{ source: "link", places: "ana-1", active: "on" }} action={refuse} submitLabel="Saxla" cancelHref="/" />);
  for (const b of [box("dik:/tariximiz/"), box("ana-1"), named("active")]) fireEvent.click(b);
  await save();
  expect([box("dik:/tariximiz/").checked, box("ana-1").checked, named("active").checked]).toEqual([true, false, false]);
});

it("a refused article stays unpublished and in its sections", async () => {
  render(<ArticleForm action={refuse} submitLabel="Saxla" />);
  for (const b of [box("medeni-irs"), named("published")]) fireEvent.click(b);
  await save();
  expect([box("tarix").checked, box("medeni-irs").checked, named("published").checked]).toEqual([true, true, false]);
});
