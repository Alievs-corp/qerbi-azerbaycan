import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { CTA, isGroup, NAV } from "../../lib/nav";
import { E2E_ADMIN } from "../../playwright.config";

test("an ad added in the panel plays in its places and disappears when switched off", async ({ page }) => {
  test.setTimeout(180_000);
  const content = (name: string) => JSON.parse(readFileSync(`content/${name}.json`, "utf8"));
  const mahal = content("regions").find((r: { settlements: unknown[] }) => r.settlements.length);
  const others = [
    ...NAV.flatMap((i) => (isGroup(i) ? i.children : i)).map((l) => l.href), CTA.href, "/foto-menbeleri/", "/mexfilik/",
    `/meqaleler/${content("articles")[0].slug}/`, `/sexsiyyetler/${content("people")[0].slug}/`,
    `/mahallar/${mahal.slug}/`, `/mahallar/${mahal.slug}/${mahal.settlements[0].slug}/`,
  ];
  const places = ["/", ...others];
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
    await expect(ad, path).toHaveCount(2);
    await ad.first().scrollIntoViewIfNeeded();
    await expect.poll(() => ad.first().locator("video").evaluate((v: HTMLVideoElement) => v.currentTime), { message: path }).toBeGreaterThan(0);
    await expect(ad.first().getByRole("link", { name: /Çay evi/ })).toHaveAttribute("href", "https://example.com/cay");
    // The button is above the link, so it stops the video instead of opening the site.
    await ad.first().getByRole("button", { name: "Reklam videosunu dayandır" }).click();
    await expect(ad.first().getByRole("button", { name: "Reklam videosunu oynat" })).toBeVisible();
  }

  // The column is beside the text on a wide screen and below it on a phone, and nothing sticks out.
  for (const path of others) {
    await page.goto(path);
    for (const [width, beside] of [[1440, true], [1024, false], [360, false]] as const) {
      await page.setViewportSize({ width, height: 800 });
      const [content, column] = [await page.locator("div:has(+ aside[aria-label=Reklam])").boundingBox(), await ad.last().boundingBox()];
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

test("an ad from a YouTube link plays in YouTube's player, which the site's policy lets in", async ({ page }) => {
  // YouTube itself is not part of the test.
  await page.route(/youtube-nocookie\.com|ytimg\.com/, (r) => r.fulfill({ contentType: "text/html", body: "<p>Pleyer</p>" }));
  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page).toHaveURL(/\/admin\/$/);
  await page.goto("/admin/reklamlar/yeni/");
  await page.locator("#name").fill("Klip");
  await page.getByRole("button", { name: "Sosial şəbəkə linki" }).click();
  await page.locator("#embed").fill("https://vimeo.com/1");
  await page.locator("input[name=places][value='dik:/tariximiz/']").check();
  await page.getByRole("button", { name: "Reklamı əlavə et" }).click();
  await expect(page.locator("#embed-error")).toContainText("Bu linkdən video tapılmadı");
  await page.locator("#embed").fill("https://youtu.be/dQw4w9WgXcQ?si=abc");
  await page.getByRole("button", { name: "Reklamı əlavə et" }).click();
  await expect(page).toHaveURL(/\/admin\/reklamlar\/\?saxlandi/);

  await page.goto("/tariximiz/");
  const ad = page.getByRole("complementary", { name: "Reklam" });
  await ad.scrollIntoViewIfNeeded();
  await expect(ad.frameLocator("iframe").getByText("Pleyer")).toBeVisible();
  await ad.getByRole("button", { name: "Reklam videosunu dayandır" }).click();
  await expect(ad.locator("iframe")).toHaveCount(0);

  await page.goto("/admin/reklamlar/");
  await page.getByRole("link", { name: /Klip/ }).click();
  await expect(page.locator("#embed")).toHaveValue("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Reklamı sil" }).click();
  await expect(page).toHaveURL(/\/admin\/reklamlar\/\?silindi/);
});
