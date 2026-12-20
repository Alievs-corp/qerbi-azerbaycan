import { execSync } from "node:child_process";
import "dotenv/config";

export default function setup() {
  const url = process.env.DATABASE_URL_TEST;
  if (!url || !url.includes("_test")) throw new Error("DATABASE_URL_TEST must point to a *_test database");
  execSync("npx prisma migrate deploy", { env: { ...process.env, DATABASE_URL: url }, stdio: "inherit" });
}
