/**
 * Checks how people turn the pages of a long list, with and without JavaScript.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openPage, test } from './pages.ts'

/**
 * Finds the pagination.
 *
 * @param page - Page of the test app.
 * @returns The pagination below the articles.
 */
function findPagination(page: Page): Locator {
  return page.getByRole('navigation', { name: 'Seiten der Artikel' })
}

/**
 * Expects that a page of the list stands there from its top, with the focus on its title.
 *
 * @param page - Page of the test app.
 * @param number - Number of the page in the list.
 */
async function expectBeginning(page: Page, number: number): Promise<void> {
  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toHaveText(`Artikel, Seite ${number} von 12`)
  await expect(title).toBeFocused()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  await expect(findPagination(page).locator('[aria-current]')).toHaveText(`Seite ${number}`)
}

test.describe('in a low window', () => {
  test.use({ viewport: { width: 1280, height: 400 } })

  test('every page begins at its top, with the focus on its title', async ({ page }) => {
    await openPage(page, '/articles?page=10')
    await findPagination(page).getByRole('link', { name: 'Nächste Seite' }).press('Enter')
    await expect(page).toHaveURL('/articles?page=11')
    await expectBeginning(page, 11)
    await findPagination(page).getByRole('link', { name: 'Nächste Seite' }).press('Enter')
    await expectBeginning(page, 12)
    await findPagination(page).getByRole('link', { name: 'Seite 1', exact: true }).press('Enter')
    await expectBeginning(page, 1)
  })

  test('a page that takes its time begins when it is there', async ({ page }) => {
    await openPage(page, '/articles?page=6')
    const link = findPagination(page).getByRole('link', { name: 'Nächste Seite' })
    await link.press('Enter')
    await expect(page).toHaveURL('/articles?page=7')
    await expect(link).toBeFocused()
    await expectBeginning(page, 7)
    await findPagination(page).getByRole('link', { name: 'Vorige Seite' }).press('Enter')
    await expectBeginning(page, 6)
  })

  test('„Zurück“ leads to the link that people have followed', async ({ page }) => {
    await openPage(page, '/articles?page=2')
    const link = findPagination(page).getByRole('link', { name: 'Nächste Seite' })
    await link.press('Enter')
    await expectBeginning(page, 3)
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Artikel, Seite 2 von 12')
    await expect(link).toBeFocused()
    await expect(link).toBeInViewport({ ratio: 1 })
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every page has an address of its own', async ({ page }) => {
    await page.goto('/articles?page=5')
    const pagination = findPagination(page)
    await expect(pagination.locator('[aria-current]')).toHaveText('Seite 5')
    await pagination.getByRole('link', { name: 'Vorige Seite' }).click()
    await expect(page).toHaveURL('/articles?page=4')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Artikel, Seite 4 von 12')
    await expect(pagination.getByRole('link')).toHaveText([
      'Vorige Seite',
      'Seite 1',
      'Seite 2',
      'Seite 3',
      'Seite 4',
      'Seite 5',
      'Seite 12',
      'Nächste Seite',
    ])
  })
})
