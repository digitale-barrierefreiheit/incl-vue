/**
 * Checks data tables where only a real browser can: heads and actions that stay in view, rows that stand still under the
 * finger, the address and the history, and what works without JavaScript.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openPage, test, waitForDrawing } from './pages.ts'
import { clickInPlace, expectTop, measureTop, scrollUntil } from './places.ts'

/**
 * Finds the button of a column.
 *
 * @param page - Tab of the browser with a table.
 * @param name - Name of the column.
 * @returns The button.
 */
function findHead(page: Page, name: string): Locator {
  return page.locator('thead').getByRole('button', { name })
}

/**
 * Finds the row of a record.
 *
 * @param page - Tab of the browser with a table.
 * @param name - Name of the record, or a part of it.
 * @returns The row.
 */
function findRow(page: Page, name: string): Locator {
  return page.locator('tbody > tr', { has: page.getByRole('rowheader', { name }) })
}

/**
 * Reads the names of the first records.
 *
 * @param page - Tab of the browser with a table.
 * @param count - How many of them.
 * @returns The names in the order of the rows.
 */
async function readNames(page: Page, count: number): Promise<string[]> {
  return (await page.getByRole('rowheader').allTextContents()).slice(0, count)
}

/**
 * Measures which part of the window the heads and the actions leave free.
 *
 * @param page - Tab of the browser with a table.
 * @returns The lower edge of the heads and the upper edge of the actions in pixels.
 */
async function measureFreePart(page: Page): Promise<[number, number]> {
  const [heads, actions] = [page.locator('thead'), page.locator('.data-table-actions')]
  const { y, height } = (await heads.boundingBox())!
  return [y + height, await measureTop(actions)]
}

test('sorting stands in the address, so that it lasts when people load the page again', async ({
  page,
}) => {
  await openPage(page, '/criteria?suche=Fokus')
  await expect(findHead(page, 'Kriterium')).toBeVisible()
  await findHead(page, 'Stufe').click()
  await findHead(page, 'Stufe').click()
  await expect(page).toHaveURL('/criteria?suche=Fokus&sortierung=stufe-absteigend')
  await expect(page.getByRole('columnheader', { name: 'Stufe' })).toHaveAttribute(
    'aria-sort',
    'descending',
  )
  const names = ['2.4.12 Fokus nicht verdeckt (erweitert)', '2.4.13 Fokus-Aussehen']
  expect(await readNames(page, 2)).toEqual(names)
  await expect(page.getByRole('status').last()).toHaveText('Sortiert nach Stufe, absteigend')
  await page.reload()
  expect(await readNames(page, 2)).toEqual(names)
})

test('the beginning comes back into view when people sort far below it', async ({ page }) => {
  await openPage(page, '/criteria')
  await scrollUntil(findRow(page, '2.4.7 Fokus sichtbar'), 300)
  await expect(page.locator('thead')).toBeInViewport({ ratio: 1 })
  await findHead(page, 'Kriterium').click()
  await expect(findRow(page, '4.1.3 Statusmeldungen')).toBeInViewport()
  const [headsEnd] = await measureFreePart(page)
  await expectTop(findRow(page, '4.1.3 Statusmeldungen'), headsEnd)
})

test('a filter begins with its button or with the Enter key, and the choice is gone then', async ({
  page,
}) => {
  await openPage(page, '/criteria')
  const field = page.getByRole('textbox', { name: 'Name oder Nummer' })
  await findRow(page, '1.1.1 Nicht-Text-Inhalt').getByRole('checkbox').check()
  await field.fill('Fokus')
  await page.getByRole('checkbox', { name: 'AAA', exact: true }).check()
  await expect(page.getByRole('rowheader')).toHaveCount(86)
  await field.press('Enter')
  await expect(page.locator('.data-table-count p')).toHaveText(
    '2 von 86 Kriterien, nichts ausgewählt',
  )
  await expect(page).toHaveTitle('2 von 86 Kriterien – Erfolgskriterien')
  await expect(field).toBeFocused()
  await expect(page.locator('.data-table-chosen')).toHaveText('Nichts ausgewählt')
  await page.getByRole('link', { name: 'Alle 86 Kriterien zeigen' }).click()
  await expect(page.locator('.data-table-count p')).toBeFocused()
  await expect(field).toHaveValue('')
})

test('the chosen rows are still chosen after „Neu laden“ and after „Zurück“', async ({ page }) => {
  await openPage(page, '/criteria?suche=Fokus')
  await findRow(page, '2.4.7 Fokus sichtbar').getByRole('checkbox').check()
  await findRow(page, '3.2.1 Bei Fokus').getByRole('checkbox').check()
  await findHead(page, 'Stufe').click()
  await expect(page).toHaveURL(/sortierung=/)
  await page.reload()
  await expect(page.locator('.data-table-chosen')).toHaveText('2 Kriterien ausgewählt')
  await expect(findRow(page, '2.4.7 Fokus sichtbar').getByRole('checkbox')).toBeChecked()
  await page.getByRole('link', { name: 'Aktionen', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aktionen')
  await page.goBack()
  await expect(page.locator('.data-table-chosen')).toHaveText('2 Kriterien ausgewählt')
  await expect(findRow(page, '3.2.1 Bei Fokus').getByRole('checkbox')).toBeChecked()
})

test('a row that the actions cut in half stands still when people click it', async ({ page }) => {
  await openPage(page, '/criteria')
  const row = findRow(page, '2.4.7 Fokus sichtbar')
  const [, actionsTop] = await measureFreePart(page)
  await scrollUntil(row, actionsTop - 30)
  const { x } = (await row.boundingBox())!
  await page.mouse.click(x + 12, actionsTop - 8)
  await expect(row.getByRole('checkbox')).toBeChecked()
  await expectTop(row, actionsTop - 30)
  await page.mouse.click(x + 12, actionsTop - 8)
  await expect(row.getByRole('checkbox')).not.toBeChecked()
  await expectTop(row, actionsTop - 30)
})

test('neither heads nor actions cover what the keyboard reaches', async ({ page }) => {
  await openPage(page, '/criteria')
  await scrollUntil(findRow(page, '2.4.7 Fokus sichtbar'), 300)
  await findRow(page, '2.4.7 Fokus sichtbar').getByRole('checkbox').focus()
  const keys = [...Array(12).fill('Tab'), ...Array(20).fill('Shift+Tab')] as string[]
  for (const key of keys) {
    await page.keyboard.press(key)
    await waitForDrawing(page)
    await waitForDrawing(page)
    const { y, height } = (await page.locator('tbody :focus').boundingBox())!
    const [headsEnd, actionsTop] = await measureFreePart(page)
    expect(y).toBeGreaterThanOrEqual(headsEnd)
    expect(y + height).toBeLessThanOrEqual(actionsTop)
  }
})

test('an action without a choice says what is missing, and moves neither buttons nor rows', async ({
  page,
}) => {
  await openPage(page, '/criteria')
  const row = findRow(page, '2.4.7 Fokus sichtbar')
  await scrollUntil(row, 300)
  const button = page.getByRole('button', { name: 'Prüfliste drucken' })
  const message = page.getByText('Fehler: Wähle mindestens ein Kriterium aus.')
  const buttonTop = await measureTop(button)
  await clickInPlace(button)
  await expect(message).toBeInViewport({ ratio: 1 })
  await expect(button).toBeFocused()
  await expectTop(button, buttonTop)
  await expectTop(row, 300)
  await clickInPlace(row.getByRole('checkbox'))
  await expect(message).toBeHidden()
  await expectTop(button, buttonTop)
  await expectTop(row, 300)
  await scrollUntil(row, 200)
  await expect(page.locator('.data-table-actions .field-error')).toHaveCount(0)
  await button.click()
  await expect(page.locator('.notice')).toContainText('Deine Prüfliste ist fertig: 2.4.7')
})

test('the link before the rows leads past all of them to the actions', async ({ page }) => {
  await openPage(page, '/criteria')
  await page.getByRole('checkbox', { name: 'Alle 86 auswählen' }).focus()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Zu den Aktionen' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Prüfliste drucken' })).toBeFocused()
})

test('a notice takes the place of deleted rows and gives them back', async ({ page }) => {
  await openPage(page, '/documents')
  await findRow(page, 'Protokoll 46').getByRole('checkbox').check()
  await findRow(page, 'Bericht 44').getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Löschen' }).click()
  const title = page.getByRole('heading', { name: '2 Dokumente sind gelöscht.' })
  await expect(title).toBeFocused()
  await expect(page.locator('tbody > tr:nth-child(3)')).toContainText('2 Dokumente sind gelöscht.')
  await expect(page.locator('.data-table-count p')).toHaveText('46 Dokumente, Seite 1 von 3')
  await expect(page.getByRole('rowheader')).toHaveCount(20)
  await page.waitForTimeout(500)
  await page.getByRole('button', { name: 'Rückgängig machen' }).click()
  await expect(findRow(page, 'Protokoll 46').getByRole('checkbox')).toBeFocused()
  await expect(title).toHaveCount(0)
  expect(await readNames(page, 3)).toEqual(['Einladung 48', 'Rechnung 47', 'Protokoll 46'])
})

test('the app sorts a table on several pages, which then begins with its first page', async ({
  page,
}) => {
  await openPage(page, '/documents?page=3')
  await expect(page.getByRole('rowheader')).toHaveCount(8)
  await findHead(page, 'Name').click()
  await expect(page).toHaveURL('/documents?sortierung=name-aufsteigend')
  expect(await readNames(page, 2)).toEqual(['Antrag 5', 'Antrag 10'])
  await expect(page.getByRole('status').last()).toHaveText('Sortiert nach Name, aufsteigend')
  await page.getByRole('link', { name: 'Nächste' }).click()
  await expect(page.locator('.data-table-count p')).toHaveText('48 Dokumente, Seite 2 von 3')
})

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 700 } })

  test('people sort with a dropdown, because the heads are missing', async ({ page }) => {
    await openPage(page, '/criteria?suche=Fokus')
    await expect(page.locator('thead')).toBeHidden()
    await page
      .getByRole('combobox', { name: 'Sortieren nach' })
      .selectOption('Kriterium, absteigend')
    await page.getByRole('button', { name: 'Sortieren' }).click()
    await expect(page).toHaveURL('/criteria?suche=Fokus&sortierung=kriterium-absteigend')
    expect(await readNames(page, 1)).toEqual(['3.2.1 Bei Fokus'])
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the server sorts and filters, and the page opens at the number', async ({ page }) => {
    await page.goto('/criteria?sortierung=stufe-aufsteigend')
    await page.getByRole('textbox', { name: 'Name oder Nummer' }).fill('Fokus')
    await page.getByRole('button', { name: 'Filtern' }).click()
    await expect(page).toHaveURL(
      /\/criteria\?suche=Fokus&sortierung=stufe-aufsteigend#[\w:-]+-count$/,
    )
    await expect(page.locator('.data-table-count p')).toHaveText('7 von 86 Kriterien')
    await expect(page.getByRole('textbox', { name: 'Name oder Nummer' })).toHaveValue('Fokus')
    await findHead(page, 'Stufe').click()
    await expect(page.getByRole('columnheader', { name: 'Stufe' })).toHaveAttribute(
      'aria-sort',
      'descending',
    )
    expect(await readNames(page, 1)).toEqual(['2.4.12 Fokus nicht verdeckt (erweitert)'])
  })
})
