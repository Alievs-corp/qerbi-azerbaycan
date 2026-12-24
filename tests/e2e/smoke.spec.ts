import { expect, test, type Page } from "@playwright/test";

const ROUTES = [
  "/", "/tariximiz/", "/medeni-irs/", "/mahallar/", "/mahallar/goyce/", "/sexsiyyetler/",
  "/xeriteler/", "/senedler/", "/arasdirmalar/", "/foto-video/", "/xatireler/",
  "/layihe-haqqinda/", "/haqqimizda/", "/meqsed/", "/menbeler/", "/foto-menbeleri/",
  "/elaqe/", "/material-gonder/", "/mexfilik/", "/meqaleler/irevan-xanligi/",
];

async function brokenImages(page: Page) {
  await page.evaluate(async () => {
    for (const img of [...document.images]) { img.loading = "eager"; if (!img.complete) await new Promise((r) => { img.onload = img.onerror = r; }); }
  });
  return page.evaluate(() => [...document.images].filter((i) => i.naturalWidth === 0).map((i) => i.src));
}

for (const route of ROUTES) {
  test(`${route} opens with a heading and no broken pictures`, async ({ page }) => {
    const res = await page.goto(route);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(await brokenImages(page)).toEqual([]);
  });
}

test("a person and a village open from their lists", async ({ page }) => {
  await page.goto("/sexsiyyetler/");
  await page.locator('main a[href^="/sexsiyyetler/"]').first().click();
  await expect(page).toHaveURL(/\/sexsiyyetler\/[^/]+\/$/);
  await expect(page.locator("h1")).toBeVisible();

  await page.goto("/mahallar/goyce/");
  await page.locator('main a[href^="/mahallar/goyce/"]').first().click();
  await expect(page).toHaveURL(/\/mahallar\/goyce\/[^/]+\/$/);
  await expect(page.locator("h1")).toBeVisible();
});

test("both fonts have every Azerbaijani letter", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(() => {
    const family = (el: Element) => getComputedStyle(el).fontFamily.split(",")[0].trim().replace(/["']/g, "");
    const fams = [family(document.querySelector("h1")!), family(document.body)];
    const c = document.createElement("canvas").getContext("2d")!;
    const out: string[] = [];
    // A letter the font lacks falls back, so its width changes with the fallback family.
    for (const f of fams) for (const ch of "əƏğĞıİşŞçÇöÖüÜ") {
      c.font = `40px "${f}", monospace`; const a = c.measureText(ch).width;
      c.font = `40px "${f}", serif`; const b = c.measureText(ch).width;
      if (a !== b) out.push(`${f}:${ch}`);
    }
    return out;
  });
  expect(missing).toEqual([]);
});

test.describe("on a 360 px phone", () => {
  test.use({ viewport: { width: 360, height: 780 } });

  for (const route of ["/", "/meqaleler/irevan-xanligi/", "/material-gonder/", "/mahallar/", "/sexsiyyetler/", "/foto-menbeleri/", "/mexfilik/"]) {
    test(`${route} does not scroll sideways`, async ({ page }) => {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }

  test("the menu opens and Escape closes it", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menyu" }).click();
    const dialog = page.getByRole("dialog", { name: "Menyu" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("the menu leads into a group, marks the page there, and closes on the way back", async ({ page }) => {
    const dialog = page.getByRole("dialog", { name: "Menyu" });
    const open = () => page.getByRole("button", { name: "Menyu" }).click();
    await page.goto("/");
    await open();
    await expect(dialog.getByRole("link", { name: "Material göndər" })).toBeInViewport();
    await dialog.getByRole("button", { name: "Arxiv" }).click();
    await expect(dialog.getByRole("link", { name: "Xatirələr" })).toBeInViewport();
    await dialog.getByRole("link", { name: "Foto və video" }).click();
    await expect(page).toHaveURL(/\/foto-video\/$/);
    await expect(dialog).toBeHidden();
    await open();
    await expect(dialog.getByRole("link", { name: "Foto və video" })).toHaveAttribute("aria-current", "page");
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    await expect(dialog).toBeHidden();
  });
});

// Playwright calls an element with opacity 0 visible, so the opacity is checked here.
for (const height of [720, 1080]) {
  test(`the last row of the footer shows at the end of the page, ${height} px high window`, async ({ page }) => {
    await page.setViewportSize({ width: 1920, height });
    await page.goto("/");
    const link = page.locator("footer").getByRole("link", { name: "Məxfilik" });
    await expect.poll(async () => {
      await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
      return link.evaluate((el) => el.checkVisibility({ opacityProperty: true }));
    }).toBe(true);
  });
}
