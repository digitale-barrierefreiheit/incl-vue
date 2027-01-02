/**
 * Checks lists that grow in a real browser: where a click leads, and what people can mark.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openPage, test } from './pages.ts'
import { clickInPlace } from './places.ts'

test('a click on a picture leads to the page of its entry', async ({ page }) => {
  await openPage(page, '/news')
  await page.locator('.collection-picture').nth(1).scrollIntoViewIfNeeded()
  await clickInPlace(page.locator('.collection-picture').nth(1))
  await expect(page).toHaveURL('/post?title=2')
})

test('the words of an entry can be marked, because they are no link', async ({ page }) => {
  await openPage(page, '/news')
  await page.getByText('Wir haben nachgefragt').dblclick({ position: { x: 5, y: 8 } })
  expect(await page.evaluate(() => getSelection()?.toString().trim())).toBe('Wir')
  await expect(page).toHaveURL('/news')
})

test('screen readers get the title first and the day in one piece', async ({ page }) => {
  await openPage(page, '/news')
  const event = page.getByRole('listitem').filter({ hasText: 'mit der Tastatur bedienen' })
  await expect(event).toMatchAriaSnapshot(`
    - listitem:
      - heading "Websites mit der Tastatur bedienen" [level=3]:
        - link "Websites mit der Tastatur bedienen"
      - paragraph:
        - time: Freitag, 9. April
      - paragraph: Ein Abend zum Ausprobieren, ohne Vorkenntnisse.
      - list:
        - listitem: 17 bis 19 Uhr
        - listitem: Online
  `)
})
