/**
 * Checks where links lead and that Nuxt opens the pages of the app.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openPage, test } from './pages.ts'

for (const [kind, name] of [
  ['link in a text', 'Anmeldung'],
  ['call to action', 'Melde dich an'],
]) {
  test(`a ${kind} opens a page of the app without loading it anew`, async ({ page }) => {
    await openPage(page, '/')
    const document = await page.evaluateHandle(() => window.document)
    await page.getByRole('link', { name, exact: true }).first().click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Anmeldung')
    expect(await document.evaluate((loaded) => loaded === window.document)).toBe(true)
  })
}

test('a link says that it leads to another website, into a protected area or to a file', async ({
  page,
}) => {
  await openPage(page, '/')
  await expect(page.getByRole('link', { name: 'WCAG 2.2 (externer Link)' })).toHaveAttribute(
    'hreflang',
    'en',
  )
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Einstellungen (Anmeldung nötig)' }),
  ).toHaveAttribute('href', '/settings')
  await expect(page.getByRole('link', { name: /^Satzung \(PDF, 142.KB\)$/ })).toHaveAttribute(
    'href',
    '/satzung.pdf',
  )
})

test('the browser opens a file itself', async ({ page }) => {
  await page.route('/satzung.pdf', (route) => route.fulfill({ body: 'Satzung' }))
  await openPage(page, '/')
  await page.getByRole('link', { name: /^Satzung/ }).click()
  await expect(page.locator('body')).toHaveText('Satzung')
})
