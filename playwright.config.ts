import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 2,
  timeout: 60_000,
  // Uses the installed Google Chrome, so there is no browser to download.
  use: { channel: "chrome", baseURL: "http://localhost:5199", trace: "off" },
  webServer: { command: "npm run dev", url: "http://localhost:5199", reuseExistingServer: true },
});
