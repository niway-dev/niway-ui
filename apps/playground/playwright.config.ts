import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  // Spec files run side by side; tests inside one file stay in order.
  // Four matches the CI runner's cores.
  workers: 4,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:4174",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 900 } },
    },
  ],
  webServer: [
    {
      command: "bunx vite preview --port 4174 --strictPort --host 127.0.0.1",
      url: "http://127.0.0.1:4174",
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      // Development React build: reports attribute hydration mismatches in the
      // console, which the production build cannot. Used by e2e/ssr.spec.ts.
      command: "bunx vite preview --outDir dist-dev --port 4175 --strictPort --host 127.0.0.1",
      url: "http://127.0.0.1:4175",
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
