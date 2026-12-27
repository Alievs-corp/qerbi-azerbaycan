import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { E2E_ADMIN } from "../../playwright.config";

test("an ad added in the panel plays in its places and disappears when switched off", async ({ page }) => {
  const mahal = JSON.parse(readFileSync("content/regions.json", "utf8")).find((r: { settlements: unknown[] }) => r.settlements.length);
  const places = ["/", "/mahallar/", `/mahallar/${mahal.slug}/`, `/mahallar/${mahal.slug}/${mahal.settlements[0].slug}/`];
  const ad = page.getByRole("complementary", { name: "Reklam" });
  for (const path of places) {
    await page.goto(path);
    await expect(ad, path).toHaveCount(0);
  }

  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page).toHaveURL(/\/admin\/$/);
  await page.getByRole("link", { name: "Reklamlar" }).click();
  await page.getByRole("link", { name: "Yeni reklam" }).click();
  await page.locator("#name").fill("Çay evi");
  await page.locator("#link").fill("example.com/cay");
  await page.getByRole("button", { name: "Reklamı əlavə et" }).click();
  await expect(page.getByText("Video seçin", { exact: true })).toBeVisible();
  await expect(page.getByText("Ən azı bir yer seçin")).toBeVisible();
  await page.getByLabel("Video faylı seç").setInputFiles("tests/e2e/fixtures/toy.webm");
  await expect(page.getByText("✓ Yükləndi")).toBeVisible();
  for (const box of await page.locator("input[name=places]").all()) await box.check();
  await page.getByRole("button", { name: "Reklamı əlavə et" }).click();
  await expect(page).toHaveURL(/\/admin\/reklamlar\/\?saxlandi/);
  await expect(page.getByText("Saytda görünür")).toBeVisible();

  for (const path of places) {
    await page.goto(path);
    await expect(ad, path).toHaveCount(path === "/" ? 2 : 1);
    await ad.first().scrollIntoViewIfNeeded();
    await expect.poll(() => ad.first().locator("video").evaluate((v: HTMLVideoElement) => v.currentTime), { message: path }).toBeGreaterThan(0);
    await expect(ad.first().getByRole("link", { name: /Çay evi/ })).toHaveAttribute("href", "https://example.com/cay");
    // The button is above the link, so it stops the video instead of opening the site.
    await ad.first().getByRole("button", { name: "Reklam videosunu dayandır" }).click();
    await expect(ad.first().getByRole("button", { name: "Reklam videosunu oynat" })).toBeVisible();
  }

  // The column is beside the text on a wide screen and below it on a phone, and nothing sticks out.
  for (const path of places.slice(1)) {
    for (const [width, beside] of [[1440, true], [1024, false], [360, false]] as const) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const [content, column] = [await page.locator("div:has(+ aside[aria-label=Reklam])").boundingBox(), await ad.boundingBox()];
      expect(column!.x >= content!.x + content!.width - 1, `${path} ${width}`).toBe(beside);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${path} ${width}`).toBe(true);
    }
  }
  await page.setViewportSize({ width: 1280, height: 720 });

  await page.goto("/admin/reklamlar/");
  await page.getByRole("link", { name: /Çay evi/ }).click();
  await page.getByRole("checkbox", { name: /Aktivdir/ }).uncheck();
  await page.getByRole("button", { name: "Dəyişiklikləri saxla" }).click();
  await expect(page.getByText("Deaktivdir")).toBeVisible();
  await page.goto("/");
  await expect(ad).toHaveCount(0);

  await page.goto("/admin/reklamlar/");
  await page.getByRole("link", { name: /Çay evi/ }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Reklamı sil" }).click();
  await expect(page).toHaveURL(/\/admin\/reklamlar\/\?silindi/);
  await expect(page.getByText("Hələ reklam yoxdur.")).toBeVisible();
});
