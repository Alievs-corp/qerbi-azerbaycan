import { expect, test } from "@playwright/test";
import { E2E_ADMIN } from "../../playwright.config";

const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

test("a video added in the panel plays on the site and disappears when deleted", async ({ page }) => {
  // YouTube itself is not part of the test.
  await page.route("https://i.ytimg.com/**", (r) => r.fulfill({ contentType: "image/gif", body: PIXEL }));
  await page.route("https://www.youtube-nocookie.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<p>pleyer</p>" }));

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Videolar" })).toHaveCount(0);

  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page).toHaveURL(/\/admin\/$/);

  await page.goto("/admin/videolar/yeni/");
  await page.locator("#title").fill("Göyçə gölündən görüntülər");
  await page.getByRole("button", { name: "YouTube linki" }).click();
  await page.locator("#link").fill("https://vimeo.com/12345");
  await page.getByRole("button", { name: "Videonu əlavə et" }).click();
  await expect(page.locator("#link-error")).toHaveText("YouTube linki düzgün deyil");
  await page.locator("#link").fill("https://youtu.be/dQw4w9WgXcQ?si=abc");
  await page.getByRole("button", { name: "Videonu əlavə et" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Videolar" })).toBeVisible();
  await page.getByRole("link", { name: /Bütün videolar/ }).click();
  await expect(page).toHaveURL(/\/foto-video\/$/);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.getByRole("button", { name: "Videonu oynat: Göyçə gölündən görüntülər" }).click();
  await expect(page.frameLocator("iframe").getByText("pleyer")).toBeVisible();

  await page.setViewportSize({ width: 360, height: 780 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.goto("/admin/videolar/");
  await page.getByRole("link", { name: /Göyçə gölündən görüntülər/ }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Videonu sil" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);
  await page.goto("/foto-video/");
  await expect(page.getByText("Bu bölmə sizin materiallarınızla dolacaq.")).toBeVisible();
});

test("a video file uploaded in the panel plays on the site and disappears when deleted", async ({ page }) => {
  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page).toHaveURL(/\/admin\/$/);

  await page.goto("/admin/videolar/yeni/");
  await page.locator("#title").fill("Kənd toyu");
  await page.getByRole("button", { name: "Videonu əlavə et" }).click();
  await expect(page.getByText("Video seçin", { exact: true })).toBeVisible();
  await page.getByLabel("Video faylı seç").setInputFiles("tests/e2e/fixtures/toy.webm");
  await expect(page.getByText("✓ Yükləndi")).toBeVisible();
  await expect(page.locator("input[name=poster]")).toHaveValue(/^\/uploads\/.+\.jpg$/);
  const brightest = await page.locator("video").evaluate(async (v: HTMLVideoElement) => {
    const still = await createImageBitmap(await (await fetch(v.poster)).blob());
    const canvas = new OffscreenCanvas(still.width, still.height);
    const x = canvas.getContext("2d")!;
    x.drawImage(still, 0, 0);
    return x.getImageData(0, 0, still.width, still.height).data.reduce((max, b, i) => (i % 4 < 3 ? Math.max(max, b) : max), 0);
  });
  expect(brightest).toBeGreaterThan(100);
  await page.getByRole("button", { name: "Videonu əlavə et" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);

  await page.goto("/foto-video/");
  await expect(page.locator("video")).toHaveCount(0);
  await page.getByRole("button", { name: "Videonu oynat: Kənd toyu" }).click();
  await expect.poll(() => page.locator("video").evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);

  await page.goto("/admin/videolar/");
  await page.getByRole("link", { name: /Kənd toyu/ }).click();
  await expect(page.locator("video")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Videonu sil" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);
  await page.goto("/foto-video/");
  await expect(page.getByText("Bu bölmə sizin materiallarınızla dolacaq.")).toBeVisible();
});
