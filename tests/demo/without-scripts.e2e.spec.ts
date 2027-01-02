/**
 * Checks what people see of the demo while the browser runs no scripts.
 *
 * @module
 */
import { expect, test } from '@playwright/test'
import { findTitle } from './frame.ts'
import { PATHS } from './pages.ts'

test.use({ javaScriptEnabled: false })

for (const path of PATHS) {
  test(`${path} is complete`, async ({ page }) => {
    await page.goto(path)
    await expect(findTitle(page)).toBeVisible()
    await expect(page.locator('.demo-strip noscript')).toBeVisible()
  })
}

test('the menu opens in a narrow window', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('buecherei/')
  await page.getByText('Menü', { exact: true }).click()
  await page.getByRole('link', { name: 'Berichte' }).click()
  await expect(findTitle(page)).toHaveText('Berichte')
})
