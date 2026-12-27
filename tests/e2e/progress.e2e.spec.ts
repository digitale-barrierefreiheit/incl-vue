/**
 * Checks what people learn while something loads or goes on, and where the focus is afterwards.
 *
 * @module
 */
import { expect, type Page } from '@playwright/test'
import { openPage, test } from './pages.ts'

/**
 * Opens the page with the dates and holds back the suggestions.
 *
 * @param page - Tab of the browser, whose clock the test sets.
 * @returns A function that lets the suggestions arrive.
 */
async function openWithoutSuggestions(page: Page): Promise<() => void> {
  let deliver: () => void = () => undefined
  const areDelivered = new Promise<void>((resolve) => {
    deliver = resolve
  })
  await page.route('**/api/suggestions', async (route) => {
    await areDelivered
    await route.continue()
  })
  await page.clock.install()
  await openPage(page, '/events')
  return deliver
}

test('the loading sign appears after a second, says when it takes longer, and tells the end', async ({
  page,
}) => {
  const deliver = await openWithoutSuggestions(page)
  const sign = page.locator('.loading')
  await expect(sign).toBeEmpty()
  await page.clock.fastForward(1000)
  await expect(sign).toHaveText('Die Vorschläge werden geladen.')
  await page.clock.fastForward(5000)
  await expect(sign).toHaveText('Die Vorschläge werden geladen. Das dauert länger als sonst.')
  deliver()
  await expect(page.getByText('Offene Sprechstunde')).toBeVisible()
  await page.clock.fastForward(200)
  await expect(sign).toHaveText('Die Vorschläge sind geladen.')
  await expect(sign).toHaveClass(/visually-hidden/)
  await page.clock.fastForward(5000)
  await expect(sign).toBeEmpty()
})

test('the focus goes from the button to the bar and on to the file', async ({ page }) => {
  await openPage(page, '/progress')
  await page.getByRole('button', { name: 'Hochladen' }).press('Enter')
  const bar = page.getByRole('progressbar', { name: 'Protokoll.pdf wird hochgeladen' })
  await expect(bar).toBeVisible()
  await expect(page.getByRole('button', { name: /Abbrechen/ })).toBeFocused()
  await expect(bar).toBeHidden()
  await expect(page.getByRole('link', { name: 'Protokoll.pdf ansehen' })).toBeFocused()
  await expect(page.locator('main [role="status"]')).toHaveText('Protokoll.pdf ist hochgeladen.')
})

test('the focus goes back to the first button when people stop the upload', async ({ page }) => {
  await openPage(page, '/progress')
  await page.getByRole('button', { name: 'Hochladen' }).press('Enter')
  await page.getByRole('button', { name: /Abbrechen/ }).press('Enter')
  await expect(page.getByRole('progressbar')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Hochladen' })).toBeFocused()
})
