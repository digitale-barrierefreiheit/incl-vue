/**
 * Checks header and footer of a website in a real browser: what stands in the strip, in the row and under „Menü“, and what
 * happens on the way to the next page.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { findMarked, findNavigation } from './navigations.ts'
import { openPage, test } from './pages.ts'
import { measureTop } from './places.ts'

test('the skip link leads past the header to the content', async ({ page }) => {
  await openPage(page, '/news')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Overlay-Tools sind keine Lösung' })).toBeFocused()
})

test('a click on the logo leads to the start of the website', async ({ page }) => {
  await openPage(page, '/news')
  await page
    .getByRole('banner')
    .getByRole('link', { name: 'Musterverein e.V. – Startseite' })
    .click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test.describe('in a wide window', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('everything stands in view, and nothing stands there twice', async ({ page }) => {
    await openPage(page, '/news')
    const header = page.getByRole('banner')
    await expect(header.getByText('Menü')).toBeHidden()
    await expect(header.getByRole('link', { name: 'Suche' })).toHaveCount(1)
    await expect(header.getByRole('radiogroup', { name: 'Darstellung' })).toHaveCount(1)
    await expect(header.getByRole('checkbox', { name: 'Mehr Kontrast' })).toHaveCount(1)
    await expect(findNavigation(page, 'Bereiche').getByRole('link')).toHaveCount(5)
    await expect(findMarked(findNavigation(page, 'Bereiche'))).toHaveText(['Neuigkeiten'])
  })
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 800 } })

  test('the strip keeps the languages, and the menu holds everything else', async ({ page }) => {
    await openPage(page, '/news')
    const header = page.getByRole('banner')
    const menu = header.getByText('Menü')
    await expect(header.getByRole('link', { name: 'Leichte Sprache' })).toBeVisible()
    await expect(header.getByRole('link', { name: 'Suche' })).toHaveCount(0)
    await expect(header.getByRole('radiogroup')).toHaveCount(0)
    const place = await measureTop(menu)
    await menu.click()
    await expect(header.getByRole('link', { name: 'Suche' })).toHaveCount(1)
    await expect(header.getByRole('radiogroup', { name: 'Darstellung' })).toHaveCount(1)
    await expect(header.getByRole('checkbox', { name: 'Mehr Kontrast' })).toHaveCount(1)
    expect(await measureTop(menu)).toBe(place)
  })

  test('the menu closes on the way to the next page, whose title gets the focus', async ({
    page,
  }) => {
    await openPage(page, '/news')
    await page.getByRole('banner').getByText('Menü').click()
    await findNavigation(page, 'Bereiche').getByRole('link', { name: 'Fragen' }).click()
    await expect(page).toHaveURL('/questions')
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
    await expect(findNavigation(page, 'Bereiche').locator('details')).not.toHaveAttribute('open')
  })

  test('a header with few areas shows them all and keeps everything in the strip', async ({
    page,
  }) => {
    await openPage(page, '/evening')
    const header = page.getByRole('banner')
    await expect(header.getByText('Menü')).toHaveCount(0)
    await expect(findNavigation(page, 'Bereiche').getByRole('link')).toHaveText([
      'Neuigkeiten',
      'Termine',
    ])
    await expect(header.getByRole('link', { name: 'Suche' })).toBeVisible()
    await expect(header.getByRole('radio', { name: 'Dunkel' })).toBeInViewport()
  })
})
