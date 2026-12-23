/**
 * Checks controls that apply at once, in a real browser with its own keys and its own scrolling.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openPage, test } from './pages.ts'

test('the Enter key and the space bar turn a switch on and off', async ({ page }) => {
  await openPage(page, '/settings')
  const audioDescription = page.getByRole('switch', { name: 'Audiodeskription' })
  await expect(audioDescription).toBeChecked()
  await audioDescription.press('Enter')
  await expect(audioDescription).not.toBeChecked()
  await audioDescription.press('Space')
  await expect(audioDescription).toBeChecked()
})

test('the Enter key switches toggle buttons and segments', async ({ page }) => {
  await openPage(page, '/settings')
  await page.getByRole('checkbox', { name: 'Fett' }).press('Enter')
  await expect(page.getByRole('checkbox', { name: 'Fett' })).toBeChecked()
  await page.getByRole('radio', { name: 'Kalender' }).press('Enter')
  await expect(page.getByRole('radio', { name: 'Kalender' })).toBeChecked()
  await expect(page.getByRole('radio', { name: 'Liste' })).not.toBeChecked()
})

test.describe('in a low window', () => {
  test.use({ viewport: { width: 640, height: 260 } })

  test('the notice below a switch comes into view', async ({ page }) => {
    await openPage(page, '/settings')
    const captions = page.getByRole('switch', { name: 'Untertitel' })
    await captions.press('Enter')
    await expect(page.locator('.notice')).toContainText('Untertitel sind weiterhin aus.')
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
    await expect(captions).not.toBeChecked()
    await expect(captions).toBeFocused()
  })
})
