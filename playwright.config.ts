/**
 * Playwright configuration for the end-to-end tests: it starts the built test app, which uses the
 * built library, and opens its pages in a browser.
 *
 * @module
 */
import { defineConfig } from '@playwright/test'

/**
 * Port of the test app.
 */
const PORT = 4380

/**
 * Address of the test app.
 */
const BASE_URL = `http://127.0.0.1:${PORT}`

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '*.e2e.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: BASE_URL,
    launchOptions: { executablePath: process.env.CHROME_PATH || undefined },
  },
  webServer: {
    command: 'node tests/app/.output/server/index.mjs',
    env: { HOST: '127.0.0.1', PORT: String(PORT) },
    url: BASE_URL,
    reuseExistingServer: false,
  },
})
