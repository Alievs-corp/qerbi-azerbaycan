import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";
import "dotenv/config";

// DB-backed tests: run against DATABASE_URL_TEST only, one file at a time (shared database).
export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "."), "server-only": path.resolve(import.meta.dirname, "tests/server-only-stub.ts") } },
  test: {
    include: ["tests/db/**/*.test.{ts,tsx}"],
    environment: "node",
    globalSetup: ["tests/db/global-setup.ts"],
    env: { DATABASE_URL: process.env.DATABASE_URL_TEST ?? "" },
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 60000,
  },
});
