import { expect, test } from "@playwright/test";

test("every kind of response carries the security headers", async ({ request }) => {
  for (const path of ["/", "/admin/giris/", "/media/landscapes/hero-1.jpg", "/api/health/"]) {
    const h = (await request.get(path)).headers();
    expect(h["content-security-policy"], path).toContain("frame-ancestors 'self'");
    expect(h["strict-transport-security"], path).toBe("max-age=31536000");
    expect(h, path).toMatchObject({ "x-frame-options": "SAMEORIGIN", "x-content-type-options": "nosniff" });
    expect(h["x-powered-by"], path).toBeUndefined();
  }
});

test("the policy blocks nothing the pages need", async ({ page }) => {
  const blocked: string[] = [];
  page.on("console", (m) => { if (/Content Security Policy/i.test(m.text())) blocked.push(m.text()); });
  for (const path of ["/", "/tariximiz/", "/foto-video/", "/material-gonder/", "/meqaleler/irevan-xanligi/", "/admin/giris/"]) {
    await page.goto(path, { waitUntil: "networkidle" });
  }
  expect(blocked).toEqual([]);
});
