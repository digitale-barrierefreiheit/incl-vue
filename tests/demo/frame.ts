/**
 * What the tests do with the frame of the demo.
 *
 * @module
 */
import type { Locator, Page } from '@playwright/test'
import type { Variant } from '../../demo/app/frame/variants.ts'

/**
 * Chooses a look of the frame in the strip above the app, as people do in a wide window.
 *
 * @param page - Page of the demo.
 * @param variant - Value of the look.
 */
export async function chooseVariant(page: Page, variant: Variant['value']): Promise<void> {
  await page.locator(`.demo-variants label:has([value="${variant}"])`).click()
}

/**
 * Finds the frame around the page.
 *
 * @param page - Page of the demo.
 * @returns The frame.
 */
export function findFrame(page: Page): Locator {
  return page.locator('.app-frame')
}

/**
 * Reads the line above the title of the page that screen readers read out together with it.
 *
 * @param page - Page of the demo.
 * @returns Words such as „Schritt 1 von 3“, or nothing if the title is not connected with any line.
 */
export function readLineAboveTitle(page: Page): Promise<string | undefined> {
  return findTitle(page).evaluate((title) => title.ariaDescribedByElements?.[0]?.textContent)
}

/**
 * Finds the title of the page.
 *
 * @param page - Page of the demo.
 * @returns The title.
 */
export function findTitle(page: Page): Locator {
  return page.getByRole('heading', { level: 1 })
}
