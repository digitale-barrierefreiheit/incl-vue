/**
 * Playwright configuration for the end-to-end tests: it starts the built test app and the built demo, which both use the
 * built library, and opens their pages in a browser.
 *
 * @module
 */
import { defineConfig } from '@playwright/test'

/**
 * Port of the test app.
 */
const PORT = 4380

/**
 * Port of the demo.
 */
const DEMO_PORT = 4381

/**
 * Address of the test app.
 */
const BASE_URL = `http://127.0.0.1:${PORT}`

/**
 * Address of the demo, which stands below another website.
 */
const DEMO_URL = `http://127.0.0.1:${DEMO_PORT}/demo/`

export default defineConfig({
  testMatch: '*.e2e.spec.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: { launchOptions: { executablePath: process.env.CHROME_PATH || undefined } },
  projects: [
    { name: 'library', testDir: 'tests/e2e', use: { baseURL: BASE_URL } },
    { name: 'demo', testDir: 'tests/demo', use: { baseURL: DEMO_URL } },
  ],
  webServer: [
    {
      command: 'node tests/app/.output/server/index.mjs',
      env: { HOST: '127.0.0.1', PORT: String(PORT) },
      url: BASE_URL,
      reuseExistingServer: false,
    },
    {
      command: `node demo/serve.ts ${DEMO_PORT}`,
      port: DEMO_PORT,
      reuseExistingServer: false,
    },
  ],
})
