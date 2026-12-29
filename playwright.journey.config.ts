import { defineConfig, devices } from "@playwright/test";

/**
 * The whole school journey, on this computer only: it uses the database in
 * .env.local, and codes are shown on screen instead of emailed. See
 * tests/journey/school.spec.ts.
 */
export default defineConfig({
  testDir: "tests/journey",
  workers: 1,
  timeout: 240_000,
  expect: { timeout: 20_000 },
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    channel: "chrome",
    baseURL: "http://localhost:3000",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
  },
});
