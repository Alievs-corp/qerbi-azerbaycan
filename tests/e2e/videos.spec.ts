import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { isGroup, NAV } from "../../lib/nav";
import { E2E_ADMIN } from "../../playwright.config";

const PIXEL = Buffer.from("R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7", "base64");

test("a video added in the panel links to YouTube on the site and disappears when deleted", async ({ page }) => {
  // YouTube itself is not part of the test.
  await page.route("https://i.ytimg.com/**", (r) => r.fulfill({ contentType: "image/gif", body: PIXEL }));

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
  const link = page.getByRole("link", { name: /Göyçə gölündən görüntülər/ });
  await expect(link).toHaveAttribute("href", "https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  await page.context().route("https://www.youtube.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<p>YouTube</p>" }));
  const opened = page.waitForEvent("popup");
  await link.click();
  const tab = await opened;
  await expect(tab).toHaveURL("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  await tab.close();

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

test("a video shows at the bottom of every page ticked for it, and only there", async ({ page }) => {
  await page.route("https://i.ytimg.com/**", (r) => r.fulfill({ contentType: "image/gif", body: PIXEL }));
  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page).toHaveURL(/\/admin\/$/);

  await page.goto("/admin/videolar/yeni/");
  await page.locator("#title").fill("Hər yerdə");
  await page.getByRole("button", { name: "YouTube linki" }).click();
  await page.locator("#link").fill("https://youtu.be/dQw4w9WgXcQ");
  const boxes = page.locator("input[name=pages]");
  for (const box of await boxes.all()) await box.uncheck();
  await page.getByRole("button", { name: "Videonu əlavə et" }).click();
  await expect(page.getByText("Ən azı bir səhifə seçin")).toBeVisible();
  for (const box of await boxes.all()) await box.check();
  await page.getByRole("checkbox", { name: "Ana səhifə" }).uncheck();
  await page.getByRole("button", { name: "Videonu əlavə et" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);

  const shown = page.getByRole("link", { name: /Hər yerdə/ });
  for (const { href } of NAV.flatMap((i) => (isGroup(i) ? i.children : i))) {
    await page.goto(href);
    await expect(shown, href).toHaveCount(1);
  }
  await page.goto("/");
  await expect(shown).toHaveCount(0);

  await page.goto("/admin/videolar/");
  await page.getByRole("link", { name: /Hər yerdə/ }).click();
  await expect(page.getByRole("checkbox", { name: "Ana səhifə" })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "Tariximiz" })).toBeChecked();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Videonu sil" }).click();
  await expect(page).toHaveURL(/\/admin\/videolar\/(\?.*)?$/);
  await page.goto("/tariximiz/");
  await expect(page.getByRole("heading", { name: "Videolar" })).toHaveCount(0);
});

test("YouTube links given to an article, a person, a mahal and a village show on their own pages", async ({ page }) => {
  await page.route("https://i.ytimg.com/**", (r) => r.fulfill({ contentType: "image/gif", body: PIXEL }));
  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(E2E_ADMIN.password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
  await expect(page).toHaveURL(/\/admin\/$/);

  // Items of the site's own content: other tests leave theirs in the database.
  const content = (name: string) => JSON.parse(readFileSync(`content/${name}.json`, "utf8"));
  const mahal = content("regions").find((r: { settlements: unknown[] }) => r.settlements.length);
  const open = async (name: string) => {
    await page.locator("main").getByRole("link", { name }).first().click();
    await expect(page.getByRole("link", { name: "Saytda bax" })).toBeVisible();
    return new URL(page.url()).pathname;
  };
  const edits: string[] = [];
  await page.goto("/admin/meqaleler/");
  edits.push(await open(content("articles")[0].title));
  await page.goto("/admin/sexsiyyetler/");
  edits.push(await open(content("people")[0].name));
  await page.goto("/admin/mahallar/");
  edits.push(await open(mahal.name));
  await page.locator("main").getByRole("link", { name: mahal.settlements[0].name, exact: true }).click();
  await expect(page).toHaveURL(/\/kend\/\d+\/$/);
  edits.push(new URL(page.url()).pathname);
  for (const edit of edits) {
    await page.goto(edit);
    const site = (await page.getByRole("link", { name: "Saytda bax" }).getAttribute("href"))!;
    await page.locator("#videos").fill("https://youtu.be/dQw4w9WgXcQ\nhttps://youtu.be/aaaaaaaaaaa");
    await page.getByRole("button", { name: "Dəyişiklikləri saxla" }).click();
    await expect(page).toHaveURL(/saxlandi/);
    await page.goto(site);
    await expect(page.getByRole("link", { name: /YouTube-da bax/ }), site).toHaveCount(2);
    await page.goto(edit);
    await expect(page.locator("#videos")).toHaveValue("https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://www.youtube.com/watch?v=aaaaaaaaaaa");
    await page.locator("#videos").fill("");
    await page.getByRole("button", { name: "Dəyişiklikləri saxla" }).click();
    await expect(page).toHaveURL(/saxlandi/);
    await page.goto(site);
    await expect(page.getByRole("link", { name: /YouTube-da bax/ }), site).toHaveCount(0);
  }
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
