import { defineConfig } from "@playwright/test";

// Each worktree sets its own LUI_PORT, so a test run never talks to another worktree's demo.
const url = `http://localhost:${process.env.LUI_PORT ?? 5199}`;

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 2,
  timeout: 60_000,
  // Uses the installed Google Chrome, so there is no browser to download.
  use: { channel: "chrome", baseURL: url, trace: "off" },
  webServer: { command: "npm run dev", url, reuseExistingServer: true },
});
