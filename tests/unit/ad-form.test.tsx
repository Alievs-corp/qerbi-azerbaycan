// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

vi.mock("@/app/actions/upload", () => ({ uploadImage: vi.fn() }));
const { AdminForm } = await import("@/components/admin/AdminForm");
const { AD_FIELDS } = await import("@/components/admin/forms");
const { AD_PLACE_GROUPS, placesText } = await import("@/lib/ads");
const { NAV, isGroup } = await import("@/lib/nav");

afterEach(cleanup);

const show = (initial: Record<string, string>) => {
  const { container } = render(<AdminForm fields={AD_FIELDS} initial={initial} action={async () => ({})} submitLabel="Saxla" cancelHref="/" />);
  return () => new FormData(container.querySelector("form")!);
};

describe("the ad form", () => {
  it("offers every place, wide and tall apart, and sends the ticked ones", () => {
    const data = show({ source: "fayl", active: "on", places: "ana-2 dik:kend" });
    const [wide, tall] = [screen.getByRole("group", { name: /Enli reklam/ }), screen.getByRole("group", { name: /Dik reklam/ })];
    for (const { label } of NAV.flatMap((i) => (isGroup(i) ? i.children : i))) {
      expect([within(wide).getAllByLabelText(label).length, within(tall).getAllByLabelText(label).length], label).toEqual([1, 1]);
    }
    fireEvent.click(within(wide).getByLabelText("Tariximiz"));
    expect(data().getAll("places")).toEqual(["ana-2", "enli:/tariximiz/", "dik:kend"]);
  });

  it("sends a video or a picture, and keeps the other when switching", () => {
    const data = show({ source: "sekil", image: "/uploads/a.jpg", active: "on" });
    expect([data().getAll("source"), data().get("image")]).toEqual([["sekil"], "/uploads/a.jpg"]);
    fireEvent.click(screen.getByRole("button", { name: "Video faylı" }));
    expect(data().getAll("source")).toEqual(["fayl"]);
    fireEvent.click(screen.getByRole("button", { name: "Sosial şəbəkə linki" }));
    fireEvent.change(screen.getByLabelText("Videonun linki"), { target: { value: "https://youtu.be/dQw4w9WgXcQ" } });
    expect([data().get("source"), data().get("embed")]).toEqual(["link", "https://youtu.be/dQw4w9WgXcQ"]);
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

describe("placesText", () => {
  it("names a few places and counts many", () => {
    expect(placesText(["ana-1", "enli:/elaqe/", "dik:mahal"])).toBe("Enli: Ana səhifə: bölmələrdən sonra, Əlaqə · Dik: Bütün mahalların öz səhifələri");
    const [wide, tall] = AD_PLACE_GROUPS.map((g) => g.pages.map((p) => p.href));
    expect(placesText([...wide, ...tall.slice(0, 5)])).toBe("Enli: bütün səhifələr · Dik: 5 yer");
  });
});
