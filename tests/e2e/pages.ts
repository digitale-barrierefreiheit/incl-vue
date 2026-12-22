/**
 * Opens the pages of the test app and makes sure that they start without a problem.
 *
 * @module
 */
import { test as base, expect } from '@playwright/test'

/**
 * Paths of all pages of the test app; with `?sent` the form comes from the server with its errors.
 */
export const PATHS = ['/', '/actions', '/form', '/form?sent', '/notifications', '/settings']

/**
 * Test that fails if the page writes a warning or an error to the console, such as one about HTML
 * from the server that differs from that in the browser.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems: string[] = []
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => {
      if (['warning', 'error'].includes(message.type())) problems.push(message.text())
    })
    await use(page)
    expect(problems).toEqual([])
  },
})
