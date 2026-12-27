/**
 * Checks what happens when people close a callout: the page below it moves up under the pointer.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openPage, test } from './pages.ts'
import { clickInPlace, measureTop } from './places.ts'
import { waitForNextClick } from './presses.ts'

test('the focus goes to what the callout has explained', async ({ page }) => {
  await openPage(page, '/events')
  await page.getByRole('button', { name: 'Hinweis schließen' }).press('Enter')
  await expect(page.locator('.callout')).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Liste' })).toBeFocused()
})

test('a double click only closes the callout', async ({ page }) => {
  await openPage(page, '/events')
  const close = page.getByRole('button', { name: 'Hinweis schließen' })
  const calendar = page.locator('.segment', { hasText: 'Kalender' })
  const heights = (await measureTop(calendar)) - (await measureTop(close))
  await close.evaluate((button, distance) => {
    button.closest<HTMLElement>('.callout')!.style.marginBlockEnd = `${distance}px`
  }, heights)
  await close.dblclick()
  await expect(page.locator('.callout')).toHaveCount(0)
  await expect(page.getByRole('radio', { name: 'Liste' })).toBeChecked()
  await waitForNextClick(page)
  await clickInPlace(calendar)
  await expect(page.getByRole('radio', { name: 'Kalender' })).toBeChecked()
})
