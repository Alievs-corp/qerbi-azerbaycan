import { expect, test } from "@playwright/test";
import { E2E_ADMIN } from "../../playwright.config";

test("a photo added in the panel shows on the site and disappears when deleted", async ({ page }) => {
  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page).toHaveURL(/\/admin\/$/);

  await page.getByRole("link", { name: "Foto və video", exact: true }).click();
  await page.getByRole("link", { name: "Yeni foto" }).click();
  await expect(page.getByRole("link", { name: "Foto və video", exact: true })).toHaveAttribute("aria-current", "page");
  await page.locator("#title").fill("Göyçə gölünün sahili");
  await page.getByRole("button", { name: "Fotonu əlavə et" }).click();
  await expect(page.getByText("Şəkil seçin")).toBeVisible();
  await page.getByLabel("Şəkil yüklə").setInputFiles("app/apple-icon.png");
  await expect(page.locator("input[name=image]")).toHaveValue(/^\/uploads\//);
  await page.getByRole("button", { name: "Fotonu əlavə et" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);

  await page.goto("/foto-video/");
  await expect(page.getByRole("heading", { name: "Fotolar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Videolar" })).toHaveCount(0);
  const href = await page.getByRole("link", { name: /Göyçə gölünün sahili: fotonu böyüt/ }).getAttribute("href");
  expect((await page.request.get(href!)).headers()["content-type"]).toBe("image/png");
  await page.setViewportSize({ width: 360, height: 780 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.goto("/admin/videolar/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("link", { name: /Göyçə gölünün sahili/ }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Fotonu sil" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);
  await page.goto("/foto-video/");
  await expect(page.getByText("Bu bölmə sizin materiallarınızla dolacaq.")).toBeVisible();
});
