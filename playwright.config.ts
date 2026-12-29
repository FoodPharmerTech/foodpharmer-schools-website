import { defineConfig, devices } from "@playwright/test";

/**
 * Opens the finished site in Chrome, at phone and computer size, and checks
 * the public pages. Run `npm run build` first. Needs no database.
 */
export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: "list",
  use: { baseURL: "http://localhost:3200", channel: "chrome" },
  projects: [
    {
      name: "phone",
      use: { ...devices["Pixel 7"], channel: "chrome" },
    },
    {
      name: "computer",
      use: { ...devices["Desktop Chrome"], channel: "chrome" },
    },
  ],
  webServer: {
    command: "npm run start -- -p 3200",
    url: "http://localhost:3200",
  },
});
