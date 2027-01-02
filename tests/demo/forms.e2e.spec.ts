/**
 * Checks what people do in the demo: they enter inspections, defects, reports and loans, and delete some of them.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openPage, test } from '../e2e/pages.ts'
import { waitForNextClick } from '../e2e/presses.ts'
import { findTitle, readLineAboveTitle } from './frame.ts'

test('a form in three steps leads to the new inspection', async ({ page }) => {
  await openPage(page, 'buecherei/pruefungen/')
  await page.getByRole('link', { name: 'Prüfung anlegen' }).click()
  await expect(findTitle(page)).toHaveText('Was geprüft wird')
  await expect(findTitle(page)).toBeFocused()
  await expect.poll(() => readLineAboveTitle(page)).toBe('Schritt 1 von 3')

  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.locator('.error-summary')).toBeFocused()
  await expect(page).toHaveTitle(/^Fehler: Schritt 1 von 3: Was geprüft wird/)
  await page.getByRole('link', { name: 'Gib der Prüfung einen Namen.' }).click()
  await page.keyboard.type('Ferienprogramm')
  await page.getByRole('radio', { name: 'Website' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()

  await expect(findTitle(page)).toBeFocused()
  await expect.poll(() => readLineAboveTitle(page)).toBe('Schritt 2 von 3')
  const form = page.getByRole('main')
  await form.getByRole('radio').first().check()
  await form.getByRole('textbox').first().fill('Startseite')
  await page.getByRole('button', { name: 'Weiter' }).click()

  await expect.poll(() => readLineAboveTitle(page)).toBe('Schritt 3 von 3')
  await page.getByRole('radio', { name: 'Alex Muster' }).check()
  await page.getByRole('textbox', { name: 'Frist' }).fill('28.5.2027')
  await page.getByRole('button', { name: 'Prüfung anlegen' }).click()

  await expect(findTitle(page)).toHaveText('Ferienprogramm')
  await expect(findTitle(page)).toBeFocused()
  await expect(page).toHaveTitle(/^Prüfung angelegt: Ferienprogramm – Bücherei Musterstadt/)
  await expect(page.locator('.notice-success')).toContainText('Die Prüfung ist angelegt.')
  await page.getByRole('link', { name: 'Prüfungen' }).first().click()
  await expect(page).toHaveTitle('Prüfungen – Bücherei Musterstadt – Prüfbuch')
  await expect(page.getByRole('link', { name: 'Ferienprogramm' })).toBeVisible()
})

test('people go back in a form and find their answers', async ({ page }) => {
  await openPage(page, 'buecherei/pruefungen/neu/')
  await page.getByRole('textbox', { name: 'Name der Prüfung' }).fill('Ferienprogramm')
  await page.getByRole('radio', { name: 'Website' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect.poll(() => readLineAboveTitle(page)).toBe('Schritt 2 von 3')
  await page.getByRole('link', { name: 'Zurück' }).click()
  await expect(page.getByRole('textbox', { name: 'Name der Prüfung' })).toHaveValue(
    'Ferienprogramm',
  )
  await expect(page.getByRole('radio', { name: 'Website' })).toBeChecked()
})

test('whoever opens a later step first begins with the first one', async ({ page }) => {
  await openPage(page, 'buecherei/pruefungen/neu/frist/')
  await expect(findTitle(page)).toHaveText('Was geprüft wird')
})

test('a defect that people have just entered can be fixed and deleted', async ({ page }) => {
  await openPage(page, 'buecherei/pruefungen/website/')
  await page.getByRole('link', { name: 'Mangel eintragen' }).click()
  await expect(page.getByRole('radio', { name: 'Website der Bücherei' })).toBeChecked()
  await page.getByRole('textbox', { name: 'Mangel in wenigen Worten' }).fill('Karte ohne Text')
  await page.getByRole('radio', { name: /^1\.1\.1/ }).check()
  await page.getByRole('radio', { name: 'Hoch' }).check()
  await page.getByRole('textbox', { name: 'Problem' }).fill('Die Karte hat keinen Alternativtext.')
  await page.getByRole('button', { name: 'Mangel eintragen' }).click()

  await expect(findTitle(page)).toHaveText('Karte ohne Text')
  await expect(page.locator('.notice-success')).toContainText('Der Mangel ist eingetragen.')
  const area = page.locator('.app-areas').getByRole('link', { name: 'Mängel' })
  await expect(area).toHaveText(/13/)
  await page.getByRole('button', { name: 'Als behoben markieren' }).click()
  await expect(area).toHaveText(/12/)

  await page.getByRole('button', { name: 'Mangel löschen' }).click()
  await page.getByRole('dialog').getByRole('button', { name: '1 Mangel löschen' }).press('Enter')
  await expect(page).toHaveTitle(/^Mangel gelöscht: Mängel/)
  await expect(page.locator('.notice-success')).toContainText(
    'Der Mangel „Karte ohne Text“ ist gelöscht.',
  )
})

test('several defects at once are fixed, and come back', async ({ page }) => {
  await openPage(page, 'buecherei/maengel/')
  await page
    .getByRole('checkbox', { name: /auswählen/ })
    .first()
    .check()
  await page.getByRole('button', { name: 'Als behoben markieren' }).click()
  const notice = page.locator('.notice-success')
  await expect(notice).toContainText('10 Mängel sind behoben.')
  await waitForNextClick(page)
  await notice.getByRole('button', { name: 'Rückgängig machen' }).click()
  await expect(notice).toHaveCount(0)
  await expect(page.locator('.app-areas').getByRole('link', { name: 'Mängel' })).toHaveText(/12/)
})

test('a filter stands in the address and leads back to everything', async ({ page }) => {
  await openPage(page, 'buecherei/maengel/')
  await page.getByRole('checkbox', { name: 'Hoch', exact: true }).check()
  await page.getByRole('button', { name: 'Filtern' }).click()
  await expect(page).toHaveURL(/schwere=Hoch/)
  const address = page.url()
  await page.goto(address)
  await expect(page.getByRole('checkbox', { name: 'Hoch', exact: true })).toBeChecked()
  await expect(page.locator('.data-table-count')).toContainText('6 von 12 Mängeln')
})

test('a report is ready after a while and keeps its summary', async ({ page }) => {
  await openPage(page, 'buecherei/pruefungen/website/')
  await page.getByRole('button', { name: 'Bericht erstellen' }).click()
  await expect(page.getByRole('progressbar')).toBeVisible()
  const report = page.getByRole('link', { name: 'Website der Bücherei, Zwischenstand' })
  await expect(report).toBeVisible()
  await waitForNextClick(page)
  await report.click()
  await expect(findTitle(page)).toHaveText('Website der Bücherei, Zwischenstand')
})

test('a small app asks one question on each page', async ({ page }) => {
  await openPage(page, 'leihregal/')
  await page.getByRole('link', { name: 'Ausleihe eintragen' }).click()
  await expect(findTitle(page)).toHaveText('Welches Gerät verleihst du?')
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(page.locator('.error-summary')).toBeFocused()
  await page.getByRole('radio', { name: 'Beamer' }).check()
  await page.getByRole('button', { name: 'Weiter' }).click()
  await expect(findTitle(page)).toHaveText('Welche Nummer hat der Ausweis?')
  await expect.poll(() => readLineAboveTitle(page)).toBe('Schritt 2 von 2')
  await page.getByRole('textbox').fill('1042')
  await page.keyboard.press('Enter')
  await expect(page).toHaveTitle(/^Ausleihe eingetragen: Ausleihen/)
  await expect(page.locator('.notice-success')).toContainText('Beamer, zurück bis 4. Mai 2027')
  await expect(page.getByText('6 Ausleihen')).toBeVisible()
})
