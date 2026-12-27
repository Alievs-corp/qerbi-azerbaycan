// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

vi.mock("@/app/actions/upload", () => ({ uploadImage: vi.fn() }));
const { AdminForm } = await import("@/components/admin/AdminForm");
const { AD_FIELDS } = await import("@/components/admin/forms");
const { AD_PLACES } = await import("@/lib/ads");

afterEach(cleanup);

const show = (initial: Record<string, string>) => {
  const { container } = render(<AdminForm fields={AD_FIELDS} initial={initial} action={async () => ({})} submitLabel="Saxla" cancelHref="/" />);
  return () => new FormData(container.querySelector("form")!);
};

describe("the ad form", () => {
  it("offers every place, wide and tall apart, and sends the ticked ones", () => {
    const data = show({ source: "fayl", active: "on", places: "ana-2 kend" });
    expect(screen.getAllByRole<HTMLInputElement>("checkbox").map((b) => b.value)).toEqual([...AD_PLACES.map((p) => p.key), "on"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Bütün mahal səhifələri" }));
    expect(data().getAll("places")).toEqual(["ana-2", "mahal", "kend"]);
    expect(screen.getByText(/Enli reklam/)).toBeTruthy();
    expect(screen.getByText(/Dik reklam/)).toBeTruthy();
  });

  it("sends a video or a picture, and keeps the other when switching", () => {
    const data = show({ source: "sekil", image: "/uploads/a.jpg", active: "on" });
    expect([data().getAll("source"), data().get("image")]).toEqual([["sekil"], "/uploads/a.jpg"]);
    fireEvent.click(screen.getByRole("button", { name: "Video" }));
    expect(data().getAll("source")).toEqual(["fayl"]);
    fireEvent.click(screen.getByRole("button", { name: "Şəkil" }));
    expect([data().get("source"), data().get("image")]).toEqual(["sekil", "/uploads/a.jpg"]);
  });

  it("can be switched off, and takes days from a calendar", () => {
    const data = show({ source: "fayl", active: "on", startsOn: "2026-12-27" });
    fireEvent.click(screen.getByRole("checkbox", { name: /Aktivdir/ }));
    expect(data().get("active")).toBeNull();
    const start = screen.getByLabelText<HTMLInputElement>(/Başlama tarixi/);
    expect([start.type, start.value]).toEqual(["date", "2026-12-27"]);
  });
});
