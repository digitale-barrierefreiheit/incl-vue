/**
 * Checks that nothing moves on a page when a badge loses its number.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openByApp, openPage, test } from './pages.ts'

test('the place of a number stays free until people open the next page', async ({ page }) => {
  await openPage(page, '/notifications')
  const link = page.getByRole('link', { name: 'Benachrichtigungen' })
  const next = page.getByRole('link', { name: 'Impressum' })
  await expect(link).toHaveAccessibleName('Benachrichtigungen, 3 neue')
  const place = (await next.boundingBox())!.x
  await page.getByRole('button', { name: 'Alle als gelesen markieren' }).click()
  await expect(link.locator('.badge-count')).toHaveText('')
  expect((await next.boundingBox())!.x).toBe(place)
  await openByApp(page, '/events')
  await expect(link.locator('.badge-count')).toHaveCount(0)
  await expect(link).toHaveAccessibleName('Benachrichtigungen')
  expect((await next.boundingBox())!.x).toBeLessThan(place)
})
