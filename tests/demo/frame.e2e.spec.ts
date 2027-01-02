/**
 * Checks the frame of the demo: its four looks, what the browser remembers of them, and the ways through the app, which
 * stands below an address of another website.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openBeforeScripts, openByApp, openPage, test } from '../e2e/pages.ts'
import { chooseVariant, findFrame, findTitle } from './frame.ts'

/**
 * Classes of the frame in all of its looks.
 */
const LOOKS = [
  { variant: 'plain', classes: 'app-frame' },
  { variant: 'emphasis', classes: 'app-frame app-frame-emphasis' },
  {
    variant: 'emphasis-plain-column',
    classes: 'app-frame app-frame-emphasis app-frame-plain-column',
  },
  { variant: 'one-column', classes: 'app-frame app-frame-in-one-column' },
] as const

test('the strip above the app switches between all looks of the frame', async ({ page }) => {
  await openPage(page, 'buecherei/')
  for (const { variant, classes } of LOOKS) {
    await chooseVariant(page, variant)
    await expect(findFrame(page)).toHaveClass(classes)
  }
})

test('the frame looks the same on the next page and during the next visit', async ({ page }) => {
  await openPage(page, 'buecherei/')
  await chooseVariant(page, 'emphasis')
  await page.getByRole('link', { name: 'Berichte' }).click()
  await expect(findTitle(page)).toHaveText('Berichte')
  await expect(findFrame(page)).toHaveClass(/app-frame-emphasis/)
  await openPage(page, 'buecherei/maengel/')
  await expect(findFrame(page)).toHaveClass(/app-frame-emphasis/)
  await expect(page.getByRole('radio', { name: 'Dunkelblauer Kopf' })).toBeChecked()
})

test('the settings switch the frame too, also in a narrow window', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await openPage(page, 'buecherei/einstellungen/')
  await expect(page.locator('.demo-variants')).toBeHidden()
  await page.getByRole('radio', { name: 'Alles in einer Spalte' }).check()
  await expect(findFrame(page)).toHaveClass(/app-frame-in-one-column/)
  const tenantInColumn = page.getByRole('switch', { name: 'Organisation oben in der Spalte' })
  await expect(tenantInColumn).toBeDisabled()
  await page.getByRole('radio', { name: 'Schlichter Kopf, getönte Spalte' }).check()
  await tenantInColumn.check()
  await expect(page.locator('.app-areas .app-tenant')).toHaveCount(1)
  await page.getByRole('switch', { name: 'Testumgebung' }).check()
  await expect(page).toHaveTitle('Testumgebung: Einstellungen – Bücherei Musterstadt – Prüfbuch')
})

test('the column keeps its width on the next page, before its scripts arrive', async ({ page }) => {
  await openPage(page, 'buecherei/')
  await page.getByRole('button', { name: 'Nur Symbole zeigen' }).click()
  const column = page.locator('.app-areas')
  const width = (await column.boundingBox())!.width
  expect(width).toBeLessThan(100)
  const deliverScripts = await openBeforeScripts(page, 'buecherei/maengel/')
  expect((await column.boundingBox())!.width).toBe(width)
  await deliverScripts()
  expect((await column.boundingBox())!.width).toBe(width)
})

test.describe('every link stays below the address of the demo', () => {
  for (const path of ['buecherei/', 'leihregal/', 'website/', 'hilfe/']) {
    test(path, async ({ page }) => {
      await openPage(page, path)
      const paths = await page
        .locator('a')
        .evaluateAll((links: HTMLAnchorElement[]) =>
          links.filter(({ host }) => host === location.host).map(({ pathname }) => pathname),
        )
      expect(paths.filter((target) => !target.startsWith('/demo/'))).toEqual([])
    })
  }
})

test('the area in which people are is marked, whether the address ends with a slash or not', async ({
  page,
}) => {
  const marked = page.locator('.app-areas [aria-current]')
  await openPage(page, 'buecherei/maengel/')
  await expect(marked).toHaveText(/^Mängel/)
  await expect(marked).toHaveAttribute('aria-current', 'page')
  await page.getByRole('link', { name: 'Berichte' }).click()
  await expect(marked).toHaveText('Berichte')
  await openPage(page, 'buecherei/maengel/suchfeld/')
  await expect(marked).toHaveText(/^Mängel/)
  await expect(marked).toHaveAttribute('aria-current', 'true')
})

test('breadcrumbs lead back to the list', async ({ page }) => {
  await openPage(page, 'buecherei/pruefungen/website/')
  const breadcrumbs = page.getByRole('navigation', { name: 'Du bist hier' })
  await expect(breadcrumbs.getByRole('listitem')).toHaveText([
    'Übersicht',
    'Prüfungen',
    'Website der Bücherei',
  ])
  await breadcrumbs.getByRole('link', { name: 'Prüfungen' }).click()
  await expect(findTitle(page)).toHaveText('Prüfungen')
})

test('people change the organisation and sign out', async ({ page }) => {
  await openPage(page, 'buecherei/')
  await page.getByRole('link', { name: 'Wechseln' }).click()
  await expect(findTitle(page)).toBeFocused()
  await page.getByRole('link', { name: 'Musikschule Musterstadt' }).click()
  await expect(page).toHaveTitle('Übersicht – Musikschule Musterstadt – Prüfbuch')
  await page.getByRole('button', { name: 'Abmelden' }).click()
  await expect(findTitle(page)).toHaveText('Du bist abgemeldet')
  await expect(page.getByRole('button', { name: 'Abmelden' })).toHaveCount(0)
  await page.getByRole('link', { name: 'Wieder anmelden' }).click()
  await expect(findTitle(page)).toHaveText('Anmelden')
})

test('a page that is missing says why and leads back', async ({ page }) => {
  await openPage(page, 'buecherei/')
  await openByApp(page, '/buecherei/pruefungen/gibt-es-nicht')
  await expect(findTitle(page)).toHaveText('Seite nicht gefunden')
  await page.getByRole('link', { name: 'Alle Prüfungen' }).click()
  await expect(findTitle(page)).toHaveText('Prüfungen')
})
