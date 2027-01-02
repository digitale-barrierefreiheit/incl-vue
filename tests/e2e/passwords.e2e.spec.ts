/**
 * Checks a password field in a real browser: where the focus stays, what comes into view, and what is left of a password when
 * people leave.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test } from './pages.ts'
import { waitForNextClick } from './presses.ts'

/**
 * Finds the input for a password.
 *
 * @param page - Page of the test app.
 * @returns The input, whether its characters can be read or not.
 */
function findInput(page: Page): Locator {
  return page.locator('input[name="password"]')
}

/**
 * Lists the rules that the password in the field meets.
 *
 * @param page - Page that asks for a new password.
 * @returns The words of each rule.
 */
function findMetRules(page: Page): Locator {
  return page.getByRole('listitem').filter({ hasText: /,\s+erfüllt/ })
}

test('the eye shows the password while people go on writing where they were', async ({ page }) => {
  await openPage(page, '/sign-in')
  const input = findInput(page)
  await input.click()
  await page.keyboard.type('Regl')
  await page.keyboard.press('ArrowLeft')
  await page.getByRole('button', { name: 'Passwort anzeigen' }).click()
  await expect(input).toHaveAttribute('type', 'text')
  await page.keyboard.type('a')
  await expect(input).toHaveValue('Regal')
  await waitForNextClick(page)
  await page.getByRole('button', { name: 'Passwort verbergen' }).click()
  await expect(input).toHaveAttribute('type', 'password')
  await expect(input).toBeFocused()
})

test('rules get their marks while people write', async ({ page }) => {
  await openPage(page, '/password')
  await findInput(page).pressSequentially('Regal-und-Tasse')
  await expect(findMetRules(page)).toHaveCount(2)
  await findInput(page).press('Backspace')
  await expect(findMetRules(page)).toHaveCount(1)
})

test('a program that fills in a password without telling anyone is noticed', async ({ page }) => {
  await openPage(page, '/password')
  await findInput(page).evaluate((input: HTMLInputElement) => {
    input.value = 'Regal-und-Tasse-und-Tisch'
  })
  await findInput(page).focus()
  await page.keyboard.press('End')
  await expect(findMetRules(page)).toHaveCount(2)
})

test('a password stays that people have written before the scripts arrive', async ({ page }) => {
  const letScriptsArrive = await openBeforeScripts(page, '/password')
  await expect(page.getByRole('button', { name: 'Passwort vorschlagen' })).toBeHidden()
  await findInput(page).fill('Regal-und-Tasse')
  await letScriptsArrive()
  await expect(findInput(page)).toHaveValue('Regal-und-Tasse')
  await expect(findMetRules(page)).toHaveCount(2)
  await expect(page.getByRole('button', { name: 'Passwort vorschlagen' })).toBeVisible()
})

test.describe('in a low window', () => {
  test.use({ viewport: { width: 390, height: 360 } })

  test('a suggestion comes into view together with its buttons', async ({ page }) => {
    await openPage(page, '/password')
    await page.getByRole('button', { name: 'Passwort vorschlagen' }).click()
    await expect(page.locator('.field-suggestion strong')).toHaveText(
      'Laterne Regen Tasse Wolke Kirsche',
    )
    await expect(page.locator('.field-suggestion strong')).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: 'Anderes vorschlagen' })).toBeInViewport()
  })
})

test('nothing is left of a password that people have sent', async ({ page }) => {
  await openPage(page, '/password')
  await page.getByRole('button', { name: 'Passwort vorschlagen' }).click()
  await expect(findInput(page)).toHaveAttribute('type', 'text')
  await page.getByRole('button', { name: 'Passwort speichern' }).click()
  await expect(page).toHaveURL(/\/form\?password=Laterne/)
  await page.goBack()
  await expect(findInput(page)).toHaveAttribute('type', 'password')
  await expect(findInput(page)).toHaveValue('')
})

test('the label is the title of a page that asks nothing else', async ({ page }) => {
  await openPage(page, '/password?sent')
  await expect(page.getByRole('heading', { level: 1, name: 'Neues Passwort' })).toBeVisible()
  await expect(findInput(page)).toHaveAccessibleName('Neues Passwort')
  await expect(findInput(page)).toHaveAccessibleDescription(
    /Dein Passwort braucht:.*Fehler: Wähle ein längeres Passwort\./,
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('people can send a password, and nothing shows that would not work', async ({ page }) => {
    await page.goto('/password')
    await expect(page.locator('.field-password-button')).toBeHidden()
    await expect(page.getByRole('button')).toHaveText(['Passwort speichern'])
    await findInput(page).fill('Regal-und-Tasse')
    await findInput(page).press('Enter')
    await expect(page).toHaveURL('/form?password=Regal-und-Tasse')
  })
})
