import { defineConfig, devices } from "@playwright/test";

const port = 8788;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } },
    },
  ],
  // The built site behind the real Worker configuration, so `/`, `/r/*` and the
  // headers behave as deployed. Run `bun run build` first.
  webServer: {
    command: `bunx wrangler dev --port ${port}`,
    cwd: "../..",
    url: `http://127.0.0.1:${port}/r/registry.json`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
