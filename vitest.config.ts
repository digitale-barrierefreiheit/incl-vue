/**
 * Vitest configuration for the unit and component tests, which live in `__tests__` folders next to
 * the code they test. The end-to-end tests (`*.e2e.spec.ts`) run with Playwright instead.
 *
 * @module
 */
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'jsdom',
    include: ['{src,lint,demo/app}/**/__tests__/*.spec.ts'],
    setupFiles: ['src/__tests__/setup.ts'],
  },
})
