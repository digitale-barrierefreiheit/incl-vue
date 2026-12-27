/**
 * Presses as people make them who have a slow or trembling hand, and how browsers treat them.
 *
 * @module
 */
import type { Locator, Page } from '@playwright/test'

/**
 * Time in milliseconds after which a click counts again when something has opened, closed or been replaced.
 */
const DOUBLE_CLICK_TIME = 550

/**
 * How often the computer repeats a key that people hold for a moment.
 */
const REPETITIONS = 12

/**
 * Waits until the next click is no longer the second one of a double click.
 *
 * @param page - Page of the test app.
 */
export async function waitForNextClick(page: Page): Promise<void> {
  await page.waitForTimeout(DOUBLE_CLICK_TIME)
}

/**
 * Holds a key until the computer has repeated it several times.
 *
 * @param page - Page of the test app.
 * @param key - Name of the key.
 */
export async function holdKey(page: Page, key: string): Promise<void> {
  for (let press = 0; press < REPETITIONS; press += 1) await page.keyboard.down(key)
  await page.keyboard.up(key)
}

/**
 * Lets a click take the focus from everything, as Safari does with buttons.
 *
 * @param page - Page of the test app.
 */
export async function clickWithoutFocus(page: Page): Promise<void> {
  await page.evaluate(() => {
    window.addEventListener('mousedown', (event) => {
      event.preventDefault()
      ;(document.activeElement as HTMLElement | null)?.blur()
    })
  })
}

/**
 * Counts how often an attribute of an element changes from now on.
 *
 * @param element - Element of the page.
 * @param attribute - Name of the attribute.
 * @returns A function that tells the number.
 */
export async function countChanges(
  element: Locator,
  attribute: string,
): Promise<() => Promise<number>> {
  const count = await element.evaluateHandle((node, name) => {
    const seen = { changes: 0 }
    new MutationObserver((changes) => {
      seen.changes += changes.length
    }).observe(node, { attributeFilter: [name] })
    return seen
  }, attribute)
  return () => count.evaluate(({ changes }) => changes)
}
