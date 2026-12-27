/**
 * Checks selection lists where only a real browser can: what shows of a closed area or of a box, where rows
 * stand, how keys move the focus, and what works without JavaScript.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test, waitForDrawing } from './pages.ts'
import { expectTop, measureTop, scrollUntil } from './places.ts'

/**
 * Questions of the page.
 */
const [LANGUAGES, TALK, HARDEST, CRITERIA] = [
  'Welche Sprachen kannst du?',
  'In welcher Sprache hältst du deinen Vortrag?',
  /^Welches Kriterium findest du am schwierigsten\?/,
  'Welche Kriterien der Stufe AA prüfst du?',
] as const

/**
 * Finds the group around a list.
 *
 * @param page - Tab of the browser with the page.
 * @param question - Question that the list answers.
 * @returns The group.
 */
function findList(page: Page, question: string | RegExp): Locator {
  return page.locator('fieldset').filter({ has: page.locator('legend', { hasText: question }) })
}

/**
 * Finds the row of an option.
 *
 * @param list - Group around the list.
 * @param name - Name of the option.
 * @returns The whole row, which answers clicks.
 */
function findRow(list: Locator, name: string): Locator {
  return list.locator('.field-choice', { hasText: name })
}

/**
 * Finds the box of a list, which scrolls by itself.
 *
 * @param list - Group around the list.
 * @returns The element around the rows.
 */
function findBox(list: Locator): Locator {
  return list.locator('.selection-list-scrolling > .field-choices')
}

/**
 * Tells how far a box is scrolled.
 *
 * @param box - The box.
 * @returns The distance in pixels.
 */
async function readScrolling(box: Locator): Promise<number> {
  return box.evaluate(({ scrollTop }) => Math.round(scrollTop))
}

/**
 * Measures where the middle of a row stands in its box.
 *
 * @param row - Row of the list.
 * @param box - The box around it.
 * @returns The place as a part of the height of the box, 0.5 in its middle.
 */
async function measurePlace(row: Locator, box: Locator): Promise<number> {
  const [rowPlace, boxPlace] = [(await row.boundingBox())!, (await box.boundingBox())!]
  return (rowPlace.y + rowPlace.height / 2 - boxPlace.y) / boxPlace.height
}

test('the search leaves what fits, and screen readers hear after a pause how much that is', async ({
  page,
}) => {
  await openPage(page, '/selection')
  const list = findList(page, LANGUAGES)
  const search = list.getByRole('textbox', { name: 'Sprache suchen' })
  await search.pressSequentially('gäl')
  await expect(list.getByRole('checkbox')).toHaveCount(1)
  await expect(list.getByRole('checkbox', { name: 'Irisch' })).toBeVisible()
  await expect(list.locator('.selection-list-count')).toHaveText('1 Sprache gefunden')
  await expect(list.getByRole('status')).toBeEmpty()
  await expect(list.getByRole('status')).toHaveText('1 Sprache gefunden')
  await search.press('Enter')
  await waitForDrawing(page)
  await expect(page.locator('.error-summary')).toBeHidden()
  await search.clear()
  await expect(list.getByRole('checkbox')).toHaveCount(8)
})

test('the closed rest shows what is chosen, and no row moves when people take it back', async ({
  page,
}) => {
  await openPage(page, '/selection?languages=da&languages=hu')
  const list = findList(page, LANGUAGES)
  const [title, row] = [list.locator('summary'), findRow(list, 'Dänisch')]
  await expect(list.getByRole('checkbox')).toHaveCount(10)
  await expect(title).toHaveText('21 weitere Sprachen, 2\u00A0ausgewählt')
  await scrollUntil(title, 200)
  const place = await measureTop(row)
  await row.click()
  await findRow(list, 'Ungarisch').click()
  await expect(title).toHaveText('21 weitere Sprachen, 0\u00A0ausgewählt')
  await expectTop(row, place)
  await row.click()
  await expect(list.getByRole('checkbox', { name: 'Dänisch' })).toBeChecked()
  await title.press('Enter')
  await expect(list.getByRole('checkbox')).toHaveCount(29)
  await expectTop(title, 200)
  await title.press('Enter')
  await expect(list.getByRole('checkbox')).toHaveCount(9)
})

test('a box ends in the middle of a row, and stays where it is when people click there', async ({
  page,
}) => {
  await openPage(page, '/selection')
  const box = findBox(findList(page, CRITERIA))
  await box.scrollIntoViewIfNeeded()
  const { x, y, height } = (await box.boundingBox())!
  const cutRow = box.locator('.field-choice', { hasText: '1.4.5 Bilder eines Textes' })
  const end = (await cutRow.boundingBox())!
  expect(Math.abs(end.y + end.height / 2 - (y + height))).toBeLessThanOrEqual(1)
  await page.mouse.click(x + 60, y + height - 6)
  await expect(cutRow.getByRole('checkbox')).toBeChecked()
  await page.mouse.click(x + 60, y + height - 6)
  await expect(cutRow.getByRole('checkbox')).not.toBeChecked()
  expect(await readScrolling(box)).toBe(0)
})

test('the row that gets the focus from the keyboard stands in the middle of its box', async ({
  page,
}) => {
  await openPage(page, '/selection')
  const list = findList(page, CRITERIA)
  const box = findBox(list)
  await box.scrollIntoViewIfNeeded()
  const top = await measureTop(box)
  await list.getByRole('textbox', { name: 'Kriterium suchen' }).focus()
  for (let step = 0; step < 12; step += 1) await page.keyboard.press('Tab')
  const row = box.locator('.field-choice', { has: page.locator(':focus') })
  await expect(row).toHaveText('2.4.5 Verschiedene Methoden')
  expect(Math.abs((await measurePlace(row, box)) - 0.5)).toBeLessThanOrEqual(0.02)
  await expectTop(box, top)
})

test('a box shows the chosen radio button as soon as the page opens', async ({ page }) => {
  await openPage(page, '/selection')
  const box = findBox(findList(page, HARDEST))
  const place = await measurePlace(box.locator('.field-choice', { hasText: '3.3.3' }), box)
  expect(place).toBeGreaterThan(0.1)
  expect(place).toBeLessThan(0.9)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('nothing moves at the end of the page when a name below a box goes away', async ({ page }) => {
  await openPage(page, '/selection?criteria=1.2.4&criteria=1.2.5')
  const list = findList(page, CRITERIA)
  await page.evaluate(() => window.scrollTo({ top: 100_000, behavior: 'instant' }))
  const row = findRow(findBox(list), '1.2.5')
  const place = await measureTop(row)
  await row.click()
  await expect(list.locator('.selection-list-chosen-names')).toHaveText('1.2.4 Untertitel (Live)')
  await waitForDrawing(page)
  await expectTop(row, place)
  await row.click()
  await waitForDrawing(page)
  await expectTop(row, place)
})

test('a link leads past all options of a box', async ({ page }) => {
  await openPage(page, '/selection')
  const link = findList(page, CRITERIA).getByRole('link', { name: 'Kriterien überspringen' })
  await link.focus()
  await expect(link).toBeInViewport()
  await link.press('Enter')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Speichern' })).toBeFocused()
})

test('the error summary leads to the first option, whatever people have searched for', async ({
  page,
}) => {
  await openPage(page, '/selection')
  const list = findList(page, LANGUAGES)
  const search = list.getByRole('textbox', { name: 'Sprache suchen' })
  const link = page.getByRole('link', { name: 'Wähle mindestens eine Sprache aus.' })
  await search.fill('dän')
  await page.getByRole('button', { name: 'Speichern' }).click()
  await expect(search).toHaveValue('')
  await link.click()
  await expect(list.getByRole('checkbox', { name: 'Arabisch' })).toBeFocused()
  await expect(list.locator('legend')).toBeInViewport({ ratio: 1 })
  await search.fill('dän')
  await link.click()
  await expect(list.getByRole('checkbox', { name: 'Dänisch' })).toBeFocused()
  await search.fill('xyz')
  await link.click()
  await expect(search).toBeFocused()
})

test('a button that clears the form also ends the search', async ({ page }) => {
  await openPage(page, '/selection')
  const [languages, hardest] = [findList(page, LANGUAGES), findList(page, HARDEST)]
  const place = await readScrolling(findBox(hardest))
  await languages.getByRole('textbox').fill('dän')
  await languages.getByRole('checkbox', { name: 'Dänisch' }).check()
  await hardest.getByRole('textbox').fill('sprache')
  await hardest.getByRole('radio', { name: '3.1.2 Sprache von Teilen' }).check()
  await page.getByRole('button', { name: 'Auswahl löschen' }).click()
  await expect(languages.getByRole('textbox')).toHaveValue('')
  await expect(languages.locator('.selection-list-count')).toHaveText(
    '29 Sprachen, nichts ausgewählt',
  )
  await expect(languages.getByRole('checkbox')).toHaveCount(8)
  await expect(hardest.getByRole('radio', { name: '3.3.3 Fehlerempfehlung' })).toBeChecked()
  await expect.poll(async () => readScrolling(findBox(hardest))).toBe(place)
})

test('answers and words stay that people have given before the scripts arrive', async ({
  page,
}) => {
  const letScriptsArrive = await openBeforeScripts(page, '/selection')
  const [languages, talk] = [findList(page, LANGUAGES), findList(page, TALK)]
  await languages.locator('summary').click()
  await languages.getByRole('checkbox', { name: 'Ungarisch' }).check()
  await talk.getByRole('radio', { name: 'Polnisch' }).check()
  await talk.getByRole('textbox').fill('isch')
  await letScriptsArrive()
  await expect(languages.getByRole('checkbox', { name: 'Ungarisch' })).toBeChecked()
  await expect(languages.getByRole('checkbox')).toHaveCount(29)
  await expect(languages.locator('.selection-list-count')).toHaveText(
    '29 Sprachen, 1\u00A0ausgewählt',
  )
  await expect(talk.getByRole('radio', { name: 'Polnisch' })).toBeChecked()
  await expect(talk.locator('.selection-list-count')).toHaveText('27 Sprachen gefunden')
})

test('answers are still there when people come back to the page', async ({ page }) => {
  await openPage(page, '/selection')
  const list = findList(page, LANGUAGES)
  await list.getByRole('checkbox', { name: 'Englisch' }).check()
  await page.goto('/')
  await page.goBack()
  await expect(list.getByRole('checkbox', { name: 'Englisch' })).toBeChecked()
  await expect(list.locator('.selection-list-count')).toHaveText('29 Sprachen, 1\u00A0ausgewählt')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('people can answer and send the form, and see their answers again', async ({ page }) => {
    await page.goto('/selection')
    const languages = findList(page, LANGUAGES)
    await expect(languages.getByText('Sprache suchen')).toBeHidden()
    await languages.locator('summary').click()
    await languages.getByRole('checkbox', { name: 'Dänisch' }).check()
    await findList(page, HARDEST).getByRole('radio', { name: '1.4.10 Umfluss' }).check()
    await page.getByRole('button', { name: 'Speichern' }).click()
    await expect(page).toHaveURL('/selection?sent=ja&languages=da&talk=fi&hardest=1.4.10')
    await expect(languages.getByRole('checkbox', { name: 'Dänisch' })).toBeChecked()
    await expect(languages.locator('summary')).toHaveText('21 weitere Sprachen, 1\u00A0ausgewählt')
    await expect(
      page.getByRole('link', { name: 'Wähle mindestens ein Kriterium aus.' }),
    ).toBeVisible()
  })
})
