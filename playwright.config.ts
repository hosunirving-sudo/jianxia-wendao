import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:5173';
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;

export default defineConfig({
  testDir: './tests/e2e',
  workers: 1,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'], baseURL,
    launchOptions: executablePath ? {
      executablePath,
      // Optional system/headless binary for development hosts without a bundled browser.
      args: ['--disable-gpu', '--disable-dev-shm-usage'],
    } : undefined,
  },
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: 'npm run dev -- --host 127.0.0.1 --port 5173 --strictPort', url: baseURL, reuseExistingServer: !process.env.CI,
  },
});
