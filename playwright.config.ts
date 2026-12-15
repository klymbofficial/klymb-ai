import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? 3297);
if (!Number.isInteger(port) || port < 1024 || port > 65535) throw new Error("E2E_PORT must be a port from 1024 to 65535");
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 2,
  timeout: 45_000,
  globalTimeout: 10 * 60_000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop-chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile-chromium", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    command: `npm run start -- --hostname 127.0.0.1 --port ${port}`,
    url: `${baseURL}/join`,
    reuseExistingServer: false,
    timeout: 60_000,
    // These public-page tests never need a real account, database, email or payment.
    env: { DATABASE_URL: "", AUTH_SECRET: "local-browser-regression-tests-only", AUTH_TRUST_HOST: "true", AUTH_DEV_LOGIN: "false" },
  },
});
