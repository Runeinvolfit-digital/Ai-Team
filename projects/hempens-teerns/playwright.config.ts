import { defineConfig } from "@playwright/test";
import { randomBytes } from "node:crypto";
const id = randomBytes(8).toString("hex");
process.env.ADMIN_EMAIL = "test@example.invalid";
process.env.DORP_TEST_KEY ??= randomBytes(24).toString("hex");
process.env.ADMIN_PASSWORD = process.env.DORP_TEST_KEY;
export default defineConfig({
  testDir: "tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: "http://127.0.0.1:3101",
    launchOptions: {
      executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    },
  },
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3101",
    url: "http://127.0.0.1:3101",
    reuseExistingServer: false,
    env: {
      DORP_DB: ".data/test-" + id + ".sqlite",
      DORP_ORIGIN: "http://127.0.0.1:3101",
      DORP_DEMO: "true",
    },
  },
});
