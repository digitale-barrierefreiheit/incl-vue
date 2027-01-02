/**
 * Checks a field for a code in a real browser: where the caret stands while people write, delete, paste and take back.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test } from './pages.ts'

/**
 * Finds the field for the code from a letter, which has twelve digits.
 *
 * @param page - Page of the test app.
 * @returns The input.
 */
function findField(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Code aus dem Brief' })
}

/**
 * Reads what stands in the field, with a line where the caret is.
 *
 * @param page - Page of the test app.
 * @returns The text.
 */
function readField(page: Page): Promise<string> {
  return findField(page).evaluate((element) => {
    const { value, selectionStart } = element as HTMLInputElement
    return `${value.slice(0, selectionStart!)}|${value.slice(selectionStart!)}`
  })
}

/**
 * Presses a key several times.
 *
 * @param page - Page of the test app.
 * @param key - Name of the key.
 * @param times - How often.
 */
async function press(page: Page, key: string, times: number): Promise<void> {
  for (let time = 0; time < times; time += 1) await page.keyboard.press(key)
}

test('the digits stand in groups while people write, and a gap goes with the digit behind it', async ({
  page,
}) => {
  await openPage(page, '/sign-in')
  await findField(page).click()
  await page.keyboard.type('48217')
  expect(await readField(page)).toBe('4821 7|')
  await page.keyboard.press('Backspace')
  expect(await readField(page)).toBe('4821|')
  await page.keyboard.type('73901156')
  expect(await readField(page)).toBe('4821 7390 1156|')
  await expect(page.locator('output')).toHaveText('482173901156')
})

test('whoever corrects a digit goes on at the same place', async ({ page }) => {
  await openPage(page, '/sign-in')
  await findField(page).pressSequentially('482193901156')
  await press(page, 'Home', 1)
  await press(page, 'ArrowRight', 6)
  await page.keyboard.press('Backspace')
  await page.keyboard.type('7')
  expect(await readField(page)).toBe('4821 7|390 1156')
  await expect(page.locator('output')).toHaveText('482173901156')
})

test('people can take back and repeat what they have written', async ({ page }) => {
  await openPage(page, '/sign-in')
  await findField(page).pressSequentially('48217')
  await press(page, 'ControlOrMeta+z', 20)
  await expect(findField(page)).toHaveValue('')
  await expect(page.locator('output')).toHaveText('')
  await press(page, 'ControlOrMeta+Shift+z', 20)
  await expect(findField(page)).toHaveValue('4821 7')
  await expect(page.locator('output')).toHaveText('48217')
})

test('a pasted code stands in groups, however people have copied it', async ({ page }) => {
  await openPage(page, '/sign-in')
  await findField(page).fill('4821-7390-1156')
  await expect(page.locator('output')).toHaveText('482173901156')
  await findField(page).press('ControlOrMeta+a')
  await page.keyboard.press('ControlOrMeta+x')
  await page.keyboard.press('ControlOrMeta+v')
  expect(await readField(page)).toBe('4821 7390 1156|')
})

test('a code from a message stands in groups of three', async ({ page }) => {
  await openPage(page, '/sign-in')
  const field = page.getByRole('textbox', { name: 'Code aus der SMS' })
  await field.fill('482173')
  await expect(field).toHaveValue('482 173')
})

test('a code stays that people have written before the scripts arrive', async ({ page }) => {
  const letScriptsArrive = await openBeforeScripts(page, '/sign-in')
  await findField(page).pressSequentially('4821739')
  await letScriptsArrive()
  expect(await readField(page)).toBe('4821739|')
  await page.keyboard.press('Tab')
  await expect(findField(page)).toHaveValue('4821 739')
  await expect(page.locator('output')).toHaveText('4821739')
})
