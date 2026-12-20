import { defineConfig, devices } from "@playwright/test";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/qerbi-azerbaycan";
const port = 4173;

// Run after `NEXT_PUBLIC_BASE_PATH=/qerbi-azerbaycan npm run build`.
export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: `http://localhost:${port}${base}/` },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: "node tests/e2e/serve-out.mjs",
    env: { NEXT_PUBLIC_BASE_PATH: base, PORT: String(port) },
    url: `http://localhost:${port}${base}/`,
    reuseExistingServer: false,
  },
});
