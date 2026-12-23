import { defineConfig, devices } from "@playwright/test";
import bcrypt from "bcryptjs";
import "dotenv/config";
import { existsSync, readFileSync } from "node:fs";

// E2E runs the real server against the test database: migrate, seed, build into .next-e2e, start.
const port = 4173;
export const E2E_ADMIN = { username: "admin", password: "e2e-parol-2026" };

// When .env also sets ADMIN_PASSWORD_HASH, Next's env loader expands "$2b$04$..." in the passed value
// as if it were variables, which ruins the hash. Escaping the dollars keeps it intact in that case.
const hash = bcrypt.hashSync(E2E_ADMIN.password, 4);
const envFileHasHash = existsSync(".env") && /^ADMIN_PASSWORD_HASH=/m.test(readFileSync(".env", "utf8"));

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  // A busy computer can hold a page back for more than the default 5 seconds.
  expect: { timeout: 15_000 },
  use: { baseURL: `http://localhost:${port}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx prisma migrate deploy && npx tsx prisma/seed.ts && npx next build && npx next start -p ${port}`,
    url: `http://localhost:${port}/`,
    timeout: 600_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL: process.env.DATABASE_URL_TEST ?? "",
      NEXT_DIST_DIR: ".next-e2e",
      ADMIN_USERNAME: E2E_ADMIN.username,
      ADMIN_PASSWORD_HASH: envFileHasHash ? hash.replaceAll("$", "\\$") : hash,
      SESSION_SECRET: "e2e-session-secret-e2e-session-secret-123",
      BLOB_READ_WRITE_TOKEN: "",
    },
  },
});
