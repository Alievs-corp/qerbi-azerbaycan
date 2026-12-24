import { expect, test, type Page } from "@playwright/test";
import { E2E_ADMIN } from "../../playwright.config";

async function login(page: Page, password = E2E_ADMIN.password) {
  await page.goto("/admin/giris/");
  await page.locator("input[name=username]").fill(E2E_ADMIN.username);
  await page.locator("input[name=password]").fill(password);
  await page.getByRole("button", { name: "Daxil ol" }).click();
}

test("the panel is closed without signing in", async ({ page }) => {
  await page.goto("/admin/");
  await expect(page).toHaveURL(/\/admin\/giris\/$/);
});

test("a wrong password is refused", async ({ page }) => {
  await login(page, "yanlis-parol");
  await expect(page.locator("form").getByRole("alert")).toHaveText("İstifadəçi adı və ya şifrə yanlışdır");
  await expect(page).toHaveURL(/\/admin\/giris\/$/);
});

test("the eye shows the password and hides it again", async ({ page }) => {
  await page.goto("/admin/giris/");
  const password = page.getByLabel("Şifrə", { exact: true });
  await password.fill("gizli-parol");
  await page.getByRole("button", { name: "Şifrəni göstər" }).click();
  await expect(password).toHaveAttribute("type", "text");
  await expect(password).toHaveValue("gizli-parol");
  await page.getByRole("button", { name: "Şifrəni gizlət" }).click();
  await expect(password).toHaveAttribute("type", "password");
});

test("signing out asks first", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  const dialog = page.getByRole("dialog", { name: "Çıxış etmək istədiyinizə əminsiniz?" });
  for (const width of [1280, 360]) {
    await page.setViewportSize({ width, height: 740 });
    await page.getByRole("button", { name: "Çıxış" }).click();
    await expect(dialog).toBeInViewport({ ratio: 1 });
    await dialog.getByRole("button", { name: "Ləğv et" }).click();
    await expect(dialog).toBeHidden();
  }
  await page.reload();
  await expect(page).toHaveURL(/\/admin\/$/);

  await page.getByRole("button", { name: "Çıxış" }).click();
  await dialog.getByRole("button", { name: "Bəli, çıx" }).click();
  await expect(page).toHaveURL(/\/admin\/giris\/$/);
  await page.goto("/admin/");
  await expect(page).toHaveURL(/\/admin\/giris\/$/);
});

test("an article written in the panel appears on the site and disappears when deleted", async ({ page, browser }) => {
  await login(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  await page.goto("/admin/meqaleler/yeni/");
  await page.locator("#title").fill("Test məqaləsi");
  await page.getByLabel("Tariximiz").check();
  await page.locator("#body").fill("Sınaq üçün yazılmış qısa mətn.");
  await page.getByLabel("Mətnə şəkil yüklə").setInputFiles("app/opengraph-image.jpg");
  await expect(page.locator("#body")).toHaveValue(/^Sınaq üçün yazılmış qısa mətn\.\n\n!\[\]\(\S+\)$/);
  await page.keyboard.type("Göyçə gölü");
  await page.getByLabel("Əlavə şəkillər yüklə").setInputFiles(["app/apple-icon.png", "app/opengraph-image.jpg"]);
  await expect(page.locator("input[name=images]")).toHaveCount(2);
  await page.getByRole("button", { name: "Məqaləni yarat" }).click();
  await expect(page).toHaveURL(/\/admin\/meqaleler\/(\?.*)?$/);

  await page.goto("/meqaleler/test-meqalesi/");
  await expect(page.locator("h1")).toHaveText("Test məqaləsi");
  await expect(page.getByText("Sınaq üçün yazılmış qısa mətn.")).toBeVisible();
  const photo = page.locator(".prose-az figure");
  await expect(photo).toHaveText("Göyçə gölü");
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.locator("img").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole("list", { name: "Məqalənin şəkilləri" }).getByRole("link")).toHaveCount(2);
  // The signed-in admin is not counted; a visitor is, once.
  await expect(page.getByText("0 baxış")).toBeVisible();
  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto("/meqaleler/test-meqalesi/");
  await expect(visitor.getByText("1 baxış")).toBeVisible();
  await visitor.reload();
  await expect(visitor.getByText("1 baxış")).toBeVisible();
  await visitor.context().close();

  await page.goto("/admin/");
  await expect(page.getByRole("listitem").filter({ hasText: "Test məqaləsi" })).toContainText("1 baxış");

  await page.goto("/admin/meqaleler/?q=Test%20m%C9%99qal%C9%99si");
  await page.getByRole("link", { name: "Test məqaləsi", exact: true }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Məqaləni sil" }).click();
  await expect(page).toHaveURL(/\/admin\/meqaleler\/(\?.*)?$/);
  expect((await page.request.get("/meqaleler/test-meqalesi/")).status()).toBe(404);
});

test("a visitor to any page is counted once a day, the admin is not", async ({ page, browser }) => {
  await login(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  const today = async () => {
    await page.goto("/admin/");
    return Number(await page.getByRole("region", { name: "Saytın ziyarətçiləri" }).locator("dd").first().textContent());
  };
  const open = async (p: Page, path: string) => {
    const counted = p.waitForResponse((r) => r.url().endsWith("/api/visit/"));
    await p.goto(path);
    expect((await counted).status()).toBe(204);
  };
  const before = await today();
  await open(page, "/");
  expect(await today()).toBe(before);
  const visitor = await (await browser.newContext()).newPage();
  await open(visitor, "/mahallar/");
  await open(visitor, "/foto-video/");
  await visitor.context().close();
  expect(await today()).toBe(before + 1);
  await page.setViewportSize({ width: 320, height: 740 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("the article list fits a phone and a tablet, with the views in sight", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  for (const width of [360, 768]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/admin/meqaleler/");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.setViewportSize({ width: 360, height: 740 });
  await expect(page.locator("tbody tr").first().getByText(/\d+ baxış/)).toBeInViewport({ ratio: 1 });
});

test("material sent from the site reaches the inbox as new", async ({ page }) => {
  const name = `E2E göndərən ${Date.now()}`;
  await page.goto("/material-gonder/");
  await page.getByLabel("Adınız").fill(name);
  await page.getByLabel("Telefon").fill("050 123 45 67");
  await page.getByLabel("Material haqqında").fill("Köhnə ailə fotosu.");
  await page.getByRole("button", { name: "Materialı göndər" }).click();
  await expect(page.getByRole("status")).toContainText("Materialınız göndərildi");

  await login(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  await page.goto("/admin/muracietler/?status=yeni");
  const row = page.getByRole("link", { name: new RegExp(name) });
  await expect(row).toBeVisible();
  await expect(row).toContainText("Yeni");
});

test("a social link saved in the panel appears on the site and goes away when emptied", async ({ page }) => {
  await login(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  await page.goto("/admin/elaqe/");
  await expect(page.locator("#instagram")).toHaveCount(0);
  await page.getByRole("button", { name: "Sosial şəbəkə linki əlavə et" }).click();
  await page.getByRole("button", { name: "Instagram", exact: true }).click();
  await page.locator("#instagram").fill("instagram.com/qerbi_test");
  await page.getByRole("button", { name: "Dəyişiklikləri saxla" }).click();
  await expect(page).toHaveURL(/saxlandi=/);

  await page.goto("/");
  await expect(page.locator("footer").getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://instagram.com/qerbi_test");
  await page.goto("/elaqe/");
  await expect(page.locator("main").getByRole("link", { name: "Instagram" })).toBeVisible();

  await page.goto("/admin/elaqe/");
  await page.getByRole("button", { name: "Instagram linkini sil" }).click();
  await page.getByRole("button", { name: "Dəyişiklikləri saxla" }).click();
  await expect(page).toHaveURL(/saxlandi=/);
  await page.goto("/");
  await expect(page.locator("footer").getByRole("link", { name: "Instagram" })).toHaveCount(0);
});

test("a video of several parts sent from the site can be watched in the inbox, but not without signing in", async ({ page, browser }) => {
  const name = `E2E video ${Date.now()}`;
  const video = Buffer.alloc(9 * 1024 * 1024, 7);
  video.write("\0\0\0\x18ftypisom", 0, "latin1");
  await page.goto("/material-gonder/");
  await page.getByLabel("Adınız").fill(name);
  await page.getByLabel("Telefon").fill("050 123 45 67");
  await page.getByLabel("Materialın növü").selectOption("Video");
  await page.getByLabel("Material haqqında").fill("Kənd toyu.");
  await page.getByLabel("Fayl seçin").setInputFiles({ name: "toy.mp4", mimeType: "video/mp4", buffer: video });
  await expect(page.getByText("✓ Yükləndi")).toBeVisible();
  await page.getByRole("button", { name: "Materialı göndər" }).click();
  await expect(page.getByRole("status")).toContainText("Materialınız göndərildi");

  await login(page);
  await expect(page).toHaveURL(/\/admin\/$/);
  await page.goto("/admin/muracietler/?status=yeni");
  await page.getByRole("link", { name: new RegExp(name) }).click();
  const src = (await page.locator("video").getAttribute("src"))!;
  expect((await (await page.request.get(src)).body()).equals(video)).toBe(true);
  const visitor = await browser.newContext();
  expect((await visitor.request.get(src, { maxRedirects: 0 })).status()).toBe(307);
  await visitor.close();

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Müraciəti sil" }).click();
  await expect(page).toHaveURL(/\/admin\/muracietler\/(\?.*)?$/);
  expect((await page.request.get(src)).status()).toBe(404);
});
