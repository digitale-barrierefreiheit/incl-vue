/**
 * Checks the names that show below symbols, with the pointer, with the keyboard and with a finger.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openPage, test } from './pages.ts'

/**
 * Finds the name that shows.
 *
 * @param page - Page of the test app.
 * @returns The sign with the name.
 */
function findName(page: Page): Locator {
  return page.locator('.tooltip:popover-open')
}

/**
 * Finds the first toolbar of the page whose buttons show only symbols.
 *
 * @param page - Page with toolbars.
 * @returns The toolbar.
 */
function findSymbols(page: Page): Locator {
  return page.getByRole('group', { name: 'Nachricht von Anna' })
}

test('the pointer shows a name after a moment, and the next one at once', async ({ page }) => {
  await openPage(page, '/editor')
  await findSymbols(page).getByRole('button', { name: 'Drucken' }).hover()
  await expect(findName(page)).toHaveCount(0, { timeout: 1 })
  await expect(findName(page)).toHaveText('Drucken')
  await findSymbols(page).getByRole('button', { name: 'Suchen' }).hover()
  await expect(findName(page)).toHaveText('Suchen', { timeout: 200 })
})

test('a name stays while the pointer rests on it, and a click on it closes it', async ({
  page,
}) => {
  await openPage(page, '/editor')
  await findSymbols(page).getByRole('button', { name: 'Drucken' }).hover()
  await findName(page).hover()
  await page.waitForTimeout(400)
  await expect(findName(page)).toHaveText('Drucken')
  await findName(page).click()
  await expect(findName(page)).toHaveCount(0)
})

test('the focus shows a name at once, and the Escape key closes it', async ({ page }) => {
  await openPage(page, '/editor')
  await findSymbols(page).getByRole('button', { name: 'Drucken' }).focus()
  await page.keyboard.press('Tab')
  await expect(findName(page)).toHaveText('Suchen')
  await page.keyboard.press('Escape')
  await expect(findName(page)).toHaveCount(0)
})

test('a button that also shows its word has no name beside it', async ({ page }) => {
  await openPage(page, '/editor')
  await findSymbols(page).getByRole('button', { name: 'Suchen' }).focus()
  await page.keyboard.press('Tab')
  await expect(findSymbols(page).getByRole('button', { name: 'Löschen' })).toBeFocused()
  await expect(findName(page)).toHaveCount(0)
})

test('a link of the app with only a symbol shows its name, which goes with the page', async ({
  page,
}) => {
  await openPage(page, '/events')
  const link = page.getByRole('main').getByRole('link', { name: 'Startseite' })
  await link.hover()
  await expect(findName(page)).toHaveText('Startseite')
  await link.press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wege')
  await expect(findName(page)).toHaveCount(0)
})

test('an open popover keeps the names of all symbols outside of it hidden', async ({ page }) => {
  await openPage(page, '/editor')
  await page.getByRole('button', { name: 'Wiederholen' }).press('Enter')
  await expect(page.locator('.popover:popover-open')).toBeVisible()
  await findSymbols(page).getByRole('button', { name: 'Drucken' }).hover()
  await page.waitForTimeout(500)
  await expect(findName(page)).toHaveCount(0)
})

test.describe('on a touchscreen', () => {
  test.use({ hasTouch: true })

  test('no name shows', async ({ page }) => {
    await openPage(page, '/editor')
    await findSymbols(page).getByRole('button', { name: 'Drucken' }).tap()
    await page.waitForTimeout(500)
    await expect(findName(page)).toHaveCount(0)
    await expect(page.getByText('Zuletzt: Gedruckt')).toBeVisible()
  })
})
