/**
 * Checks how people choose the colors of an app or a website: at once, for their next visit, and before the browser paints
 * anything.
 *
 * @module
 */
import { expect, type Page } from '@playwright/test'
import { openBeforeScripts, openByApp, openPage, test } from './pages.ts'

/**
 * Largest share of white in the background of a dark page.
 */
const DARK = 0.2

/**
 * Measures how bright the color behind the text of a page is.
 *
 * @param page - Page of the test app.
 * @returns A number from 0 for black to 1 for white.
 */
function measureBrightness(page: Page): Promise<number> {
  return page.locator('body').evaluate((body) => {
    const shares = getComputedStyle(body).backgroundColor.match(/\d+/g)!.slice(0, 3)
    return shares.reduce((sum, share) => sum + Number(share), 0) / (3 * 255)
  })
}

/**
 * Waits until people see the page in a mode.
 *
 * @param page - Page of the test app.
 * @param scheme - The mode.
 */
async function expectMode(page: Page, scheme: 'light' | 'dark'): Promise<void> {
  await expect
    .poll(async () => (await measureBrightness(page)) > DARK, { message: `${scheme} mode` })
    .toBe(scheme === 'light')
}

/**
 * Lists the addresses of the logos that people see.
 *
 * @param page - Page with the frame of a website.
 * @returns The files, in their order on the page.
 */
function listLogos(page: Page): Promise<string[]> {
  return page
    .locator('img[src*="/logo_"]')
    .evaluateAll((pictures) =>
      pictures
        .filter((picture) => picture.checkVisibility())
        .map((picture) => picture.getAttribute('src')!),
    )
}

test('every page has the script for its head once, also after the app has opened the next one', async ({
  page,
}) => {
  await openPage(page, '/news')
  const script = page.locator('head > script[src="/_dbf/head.js"]')
  await expect(script).toHaveCount(1)
  await expect(script).not.toHaveAttribute('defer')
  await expect(script).not.toHaveAttribute('type', 'module')
  await openByApp(page, '/')
  await expect(script).toHaveCount(1)
})

test('a choice changes the page at once, with every logo on it', async ({ page }) => {
  await openPage(page, '/news')
  await expectMode(page, 'light')
  expect(await listLogos(page)).toEqual(['/brand/logo_light.svg', '/brand/logo_dark.svg'])
  await page.locator('.header-strip label:has(.icon-color-scheme-dark)').click()
  await expectMode(page, 'dark')
  expect(await listLogos(page)).toEqual(['/brand/logo_dark.svg', '/brand/logo_dark.svg'])
  await page.locator('.header-strip label:has(.icon-color-scheme-device)').click()
  await expectMode(page, 'light')
})

test('the next page shows what people have chosen before its scripts arrive', async ({ page }) => {
  await openPage(page, '/news')
  await page.locator('.header-strip label:has(.icon-color-scheme-dark)').click()
  await expectMode(page, 'dark')
  await page.locator('.header-strip .contrast-switch').click()
  await expect(page.locator('html')).toHaveAttribute('data-dbf-contrast', 'more')

  const letScriptsArrive = await openBeforeScripts(page, '/evening')
  await expectMode(page, 'dark')
  await expect(page.locator('html')).toHaveAttribute('data-dbf-contrast', 'more')
  await expect(page.locator('.color-scheme-switch')).toBeHidden()
  await letScriptsArrive()
  await expect(page.getByRole('radio', { name: 'Dunkel' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'Mehr Kontrast' })).toBeChecked()
})

test('another tab with the same website follows a choice', async ({ page, context }) => {
  await openPage(page, '/evening')
  const other = await context.newPage()
  await openPage(other, '/news')
  await other.locator('.header-strip label:has(.icon-color-scheme-dark)').click()
  await expectMode(page, 'dark')
  await expect(page.getByRole('radio', { name: 'Dunkel' })).toBeChecked()
})

test('a choice holds however soon people leave the page', async ({ page }) => {
  await openPage(page, '/evening')
  await page.getByRole('radio', { name: 'Wie dein Gerät' }).press('ArrowRight')
  await page.goto('/news')
  await expectMode(page, 'dark')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, colorScheme: 'dark' })

  test('a page follows the device, and nothing offers a choice', async ({ page }) => {
    await page.goto('/evening')
    await expectMode(page, 'dark')
    await expect(page.locator('.color-scheme-switch')).toBeHidden()
    await expect(page.locator('.contrast-switch')).toBeHidden()
  })
})
