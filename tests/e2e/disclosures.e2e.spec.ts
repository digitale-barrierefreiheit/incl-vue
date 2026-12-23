/**
 * Checks what opens and closes the areas of disclosures in a real browser.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test, waitForDrawing } from './pages.ts'

/**
 * Finds the title of a disclosure.
 *
 * @param page - Page of the test app.
 * @param words - Words of the title.
 * @returns The title.
 */
function findTitle(page: Page, words: string): Locator {
  return page.locator('summary', { hasText: words })
}

/**
 * Measures where an element stands in the window.
 *
 * @param element - Element of the page.
 * @returns The distance to the top of the window in pixels.
 */
async function measureTop(element: Locator): Promise<number> {
  return Math.round((await element.boundingBox())!.y)
}

/**
 * Opens the first section of an accordion and then, further down, the second one, so that the first one
 * closes above the clicked title, which has to stay in its place.
 *
 * @param page - Page of the test app.
 * @returns How far the page itself was scrolled to keep the title there, in pixels.
 */
async function checkTitleStays(page: Page): Promise<number> {
  await findTitle(page, 'Wer darf mitmachen?').press('Enter')
  await expect(page.getByText('Alle dürfen mitmachen.').first()).toBeVisible()
  await waitForDrawing(page)
  const title = findTitle(page, 'Wie lange dauert es?')
  await title.evaluate((element) => element.scrollIntoView({ block: 'center' }))
  const place = await measureTop(title)
  const scrolled = await page.evaluate(() => window.scrollY)
  await title.click()
  await expect(page.getByText('Es dauert eine Stunde.')).toBeVisible()
  await expect(page.getByText('Alle dürfen mitmachen.').first()).toBeHidden()
  await expect.poll(async () => Math.abs((await measureTop(title)) - place)).toBeLessThanOrEqual(1)
  return Math.round(scrolled - (await page.evaluate(() => window.scrollY)))
}

test.describe('in a low window', () => {
  test.use({ viewport: { width: 1280, height: 400 } })

  test('a section closes when another one opens, and the clicked title stays in its place', async ({
    page,
  }) => {
    await openPage(page, '/questions')
    expect(await checkTitleStays(page)).toBeGreaterThan(400)
  })

  test('the clicked title also stays in a column that scrolls by itself, and the page does not move', async ({
    page,
  }) => {
    await openPage(page, '/questions')
    await page.getByRole('main').evaluate((column) => {
      column.style.cssText = 'max-block-size: 300px; overflow-y: auto'
    })
    expect(await checkTitleStays(page)).toBe(0)
  })
})

test('several sections stay open where the accordion allows it', async ({ page }) => {
  await openPage(page, '/questions')
  await findTitle(page, 'Gibt es Parkplätze?').click()
  await expect(page.getByText('Ja, im Hof.')).toBeVisible()
  await expect(page.getByText('Ja, am Eingang.')).toBeVisible()
})

test('a link leads into a closed area of the same page', async ({ page }) => {
  await openPage(page, '/questions')
  await page.getByRole('link', { name: 'Sprachen' }).click()
  await expect(page.getByText('Wir sprechen Deutsch und Gebärdensprache.')).toBeInViewport()
  await expect(findTitle(page, 'Welche Sprachen sprecht ihr?')).toBeInViewport({ ratio: 1 })
})

test('an address leads into a closed area when the page opens', async ({ page }) => {
  await openPage(page, '/questions#sprachen')
  await expect(page.getByText('Wir sprechen Deutsch und Gebärdensprache.')).toBeInViewport()
  await expect(findTitle(page, 'Welche Sprachen sprecht ihr?')).toBeInViewport({ ratio: 1 })
})

test('an area stays open that people have opened before the scripts arrive', async ({ page }) => {
  const letScriptsArrive = await openBeforeScripts(page, '/questions')
  await findTitle(page, 'Was ist eine Induktionsschleife?').click()
  await expect(page.getByText('Sie überträgt den Ton')).toBeVisible()
  await letScriptsArrive()
  await expect(page.getByText('Sie überträgt den Ton')).toBeVisible()
  await findTitle(page, 'Was ist eine Induktionsschleife?').click()
  await expect(page.getByText('Sie überträgt den Ton')).toBeHidden()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('people open and close every section', async ({ page }) => {
    await page.goto('/questions')
    await findTitle(page, 'Wer darf mitmachen?').click()
    await expect(page.getByText('Alle dürfen mitmachen.').first()).toBeVisible()
    await findTitle(page, 'Wie lange dauert es?').click()
    await expect(page.getByText('Es dauert eine Stunde.')).toBeVisible()
    await expect(page.getByText('Alle dürfen mitmachen.').first()).toBeHidden()
  })
})
