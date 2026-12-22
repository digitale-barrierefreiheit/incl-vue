/**
 * Checks how people find and correct their errors in a form, with and without JavaScript.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { test } from './pages.ts'

test('the error summary takes the focus after the form was sent', async ({ page }) => {
  await page.goto('/form')
  await page.getByRole('button', { name: 'Anmelden' }).click()
  await expect(page.locator('.error-summary')).toBeFocused()
  await expect(page.locator('.error-summary')).toBeInViewport()
  await expect(page).toHaveTitle('Fehler: Anmeldung')
})

test('a link of the error summary shows the field from its label on', async ({ page }) => {
  await page.goto('/form?sent')
  await page.getByRole('link', { name: 'Wähle dein Bundesland aus.' }).click()
  await expect(page.getByRole('combobox', { name: 'Bundesland' })).toBeFocused()
  await expect(page.locator('label[for="state"]')).toBeInViewport({ ratio: 1 })
})

test('a link of the error summary leads to the first available answer', async ({ page }) => {
  await page.goto('/form?sent')
  await page.getByRole('link', { name: 'Wähle aus, wie du teilnimmst.' }).click()
  await expect(page.getByRole('radio', { name: 'Vor Ort' })).toBeFocused()
  await expect(page.getByText('Wie nimmst du teil?')).toBeInViewport({ ratio: 1 })
})

test('the form keeps its errors until it is sent again', async ({ page }) => {
  await page.goto('/form?sent')
  await page.getByRole('textbox', { name: 'E-Mail-Adresse' }).fill('anna@example.org')
  const link = page.getByRole('link', { name: 'Gib deine E-Mail-Adresse ein.' })
  await expect(link).toBeVisible()
  await page.getByRole('button', { name: 'Anmelden' }).click()
  await expect(link).toBeHidden()
  await expect(page.locator('.error-summary')).toBeFocused()
})

test('the keyboard answers every question', async ({ page }) => {
  await page.goto('/form')
  await page.getByRole('textbox', { name: 'E-Mail-Adresse' }).fill('anna@example.org')
  await page.getByRole('combobox', { name: 'Bundesland' }).selectOption('Thüringen')
  await page.getByRole('radio', { name: 'Vor Ort' }).press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'Per Videotelefonie' })).toBeChecked()
  await page.getByRole('radio', { name: 'Telefon', exact: true }).press('Enter')
  await page.getByRole('checkbox', { name: 'Mittwoch' }).press('Enter')
  await expect(page.getByRole('checkbox', { name: 'Mittwoch' })).toBeChecked()
  await page.getByRole('checkbox', { name: /^Ihr dürft/ }).press('Space')
  await page.getByRole('button', { name: 'Anmelden' }).press('Enter')
  await expect(page.locator('.error-summary')).toBeHidden()
  await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0)
})

test('the text area counts characters, but cuts nothing off', async ({ page }) => {
  await page.goto('/form')
  const message = page.getByRole('textbox', { name: 'Nachricht' })
  await message.fill('Ich komme erst um 19 Uhr.')
  await expect(page.locator('.field-count')).toHaveText('5 Zeichen zu viel')
  await expect(message).toHaveValue('Ich komme erst um 19 Uhr.')
})

test('people learn the name, the hint and the error of a field from its control', async ({
  page,
}) => {
  await page.goto('/form?sent')
  const email = page.getByRole('textbox', { name: 'E-Mail-Adresse' })
  await expect(email).toHaveAccessibleDescription(
    'An sie schicken wir die Bestätigung. Fehler: Gib deine E-Mail-Adresse ein.',
  )
  await expect(page.getByRole('radiogroup', { name: 'Wie nimmst du teil?' })).toHaveAttribute(
    'aria-invalid',
    'true',
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the browser moves the focus to the errors that the server has found', async ({ page }) => {
    await page.goto('/form?sent')
    await expect(page.locator('.error-summary:focus')).toBeVisible()
  })

  test('people can answer and send the form', async ({ page }) => {
    await page.goto('/form')
    await page.getByRole('textbox', { name: 'E-Mail-Adresse' }).fill('anna@example.org')
    await page.getByRole('radio', { name: 'Telefon', exact: true }).check()
    await page.getByRole('checkbox', { name: 'Montag' }).check()
    await page.getByRole('button', { name: 'Anmelden' }).click()
    await expect(page).toHaveURL(
      '/form?email=anna%40example.org&message=&state=&reply=telefon&days=montag',
    )
  })
})
