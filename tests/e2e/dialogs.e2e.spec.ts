/**
 * Checks that people find their way into a dialog and back, and that nothing happens by mistake.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openPage, test, waitForDrawing } from './pages.ts'
import { clickInPlace } from './places.ts'
import { clickWithoutFocus, countChanges, holdKey, waitForNextClick } from './presses.ts'

/**
 * Time in milliseconds after which clicks count in a dialog that has opened.
 */
const OPENING_TIME = 1050

/**
 * Finds a button outside of the dialogs.
 *
 * @param page - Page with the draft.
 * @param name - Label of the button.
 * @returns The button.
 */
function findOpener(page: Page, name: string): Locator {
  return page.locator('main > .actions').getByRole('button', { name })
}

/**
 * Finds the dialog that asks before the draft is deleted.
 *
 * @param page - Page with the draft.
 * @returns The dialog.
 */
function findQuestion(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Entwurf löschen?' })
}

/**
 * Finds the dialog that takes the address of a link.
 *
 * @param page - Page with the draft.
 * @returns The dialog.
 */
function findTask(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Link einfügen' })
}

/**
 * Finds a button in a dialog.
 *
 * @param dialog - The dialog.
 * @param name - Label of the button.
 * @returns The button.
 */
function findButton(dialog: Locator, name: string): Locator {
  return dialog.getByRole('button', { name, exact: true })
}

test.describe('a question', () => {
  test('begins at „Abbrechen“, keeps the focus and gives it back', async ({ page }) => {
    await openPage(page, '/drafts')
    const opener = findOpener(page, 'Entwurf löschen')
    const dialog = findQuestion(page)
    await opener.press('Enter')
    await expect(findButton(dialog, 'Abbrechen')).toBeFocused()
    for (let step = 0; step < 6; step += 1) {
      await page.keyboard.press('Tab')
      const isOutside = await page.evaluate(
        () => document.activeElement!.closest('main, header, footer, dialog')?.tagName !== 'DIALOG',
      )
      const hasFocus = await page.evaluate(() => document.activeElement !== document.body)
      expect(isOutside && hasFocus).toBe(false)
    }
    await findButton(dialog, 'Abbrechen').focus()
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })

  test('gives the focus back to a button that a click does not focus, as in Safari', async ({
    page,
  }) => {
    await openPage(page, '/drafts')
    await clickWithoutFocus(page)
    const opener = findOpener(page, 'Entwurf löschen')
    await opener.click()
    await expect(findButton(findQuestion(page), 'Abbrechen')).toBeFocused()
    await page.waitForTimeout(OPENING_TIME)
    await findButton(findQuestion(page), 'Abbrechen').click()
    await expect(findQuestion(page)).toBeHidden()
    await expect(opener).toBeFocused()
  })

  test('stays open after a click beside it', async ({ page }) => {
    await openPage(page, '/drafts')
    await findOpener(page, 'Entwurf löschen').click()
    await page.waitForTimeout(OPENING_TIME)
    await page.mouse.click(5, 5)
    await expect(findQuestion(page)).toBeVisible()
  })

  test('waits for the server, closes, and the notice comes into view with the button', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 300 })
    await openPage(page, '/drafts')
    const opener = findOpener(page, 'Entwurf löschen')
    const dialog = findQuestion(page)
    await opener.press('Enter')
    await findButton(dialog, 'Entwurf löschen').press('Enter')
    await expect(dialog.locator('.actions').getByRole('button').last()).toHaveText('Schließen')
    await expect(dialog).toBeHidden()
    await expect(page.locator('.notice')).toContainText('Der Entwurf ist gelöscht.')
    await expect(page.locator('.notice-title')).toBeInViewport({ ratio: 0.99 })
    await expect(opener).toBeFocused()
    await expect(opener).toBeInViewport({ ratio: 0.99 })
  })

  test('lies at the lower edge of a phone, and in the middle of a large window', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 700 })
    await openPage(page, '/drafts')
    await findOpener(page, 'Entwurf löschen').press('Enter')
    const onPhone = (await findQuestion(page).boundingBox())!
    expect(Math.round(onPhone.y + onPhone.height)).toBe(700)
    await page.setViewportSize({ width: 1200, height: 700 })
    const onDesk = (await findQuestion(page).boundingBox())!
    expect(onDesk.y).toBeCloseTo(700 - onDesk.y - onDesk.height, -1)
  })
})

test.describe('a second press', () => {
  test('of a double click opens the dialog once and triggers nothing in it', async ({ page }) => {
    await openPage(page, '/drafts')
    const dialog = findQuestion(page)
    const opener = findOpener(page, 'Entwurf löschen')
    await opener.press('Enter')
    const action = (await findButton(dialog, 'Entwurf löschen').boundingBox())!
    await page.keyboard.press('Escape')
    await opener.evaluate((button, { x, y }) => {
      Object.assign(button.style, { position: 'fixed', left: `${x}px`, top: `${y}px` })
    }, action)
    await opener.dblclick()
    await expect(findButton(dialog, 'Abbrechen')).toBeFocused()
    await expect(findButton(dialog, 'Entwurf löschen')).not.toHaveAttribute('aria-disabled')
    await page.waitForTimeout(OPENING_TIME)
    await expect(dialog).toBeVisible()
    await expect(page.locator('.notice')).toBeHidden()
  })

  test('of a double click on „Abbrechen“ triggers nothing on the page behind', async ({ page }) => {
    await openPage(page, '/drafts')
    const dialog = findQuestion(page)
    const opener = findOpener(page, 'Entwurf löschen')
    await opener.press('Enter')
    const cancel = (await findButton(dialog, 'Abbrechen').boundingBox())!
    await opener.evaluate((button, { x, y }) => {
      Object.assign(button.style, { position: 'fixed', left: `${x}px`, top: `${y}px` })
    }, cancel)
    await page.waitForTimeout(OPENING_TIME)
    await page.mouse.dblclick(cancel.x + 20, cancel.y + cancel.height / 2)
    await waitForNextClick(page)
    await expect(dialog).toBeHidden()
    await clickInPlace(opener)
    await expect(dialog).toBeVisible()
  })

  test('of a held Enter key opens the dialog once', async ({ page }) => {
    await openPage(page, '/drafts')
    const dialog = page.locator('dialog', { hasText: 'Entwurf löschen?' })
    const readChanges = await countChanges(dialog, 'open')
    await findOpener(page, 'Entwurf löschen').focus()
    await holdKey(page, 'Enter')
    await expect(dialog).toBeVisible()
    expect(await readChanges()).toBe(1)
  })
})

test.describe('a small task', () => {
  test('begins in its field, and people hear about every mistake there', async ({ page }) => {
    await openPage(page, '/drafts')
    const dialog = findTask(page)
    const field = dialog.getByRole('textbox', { name: 'Adresse der Seite' })
    const line = dialog.locator('.visually-hidden[aria-live]')
    const opener = findOpener(page, 'Link einfügen')
    await opener.press('Enter')
    await expect(field).toBeFocused()
    await page.keyboard.type('w3.org')
    await page.keyboard.press('Enter')
    await expect(dialog.locator('.field-error')).toContainText('Die Adresse beginnt mit https://.')
    await expect(field).toBeFocused()
    await expect(line).toContainText('Die Adresse beginnt mit https://.')
    await field.fill('https://w3.org/')
    await findButton(dialog, 'Link einfügen').press('Enter')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
    await expect(page.getByRole('main').getByRole('listitem')).toHaveText('https://w3.org/')
  })

  test('keeps what people have written when they close and open it again', async ({ page }) => {
    await openPage(page, '/drafts')
    const field = findTask(page).getByRole('textbox')
    await findOpener(page, 'Link einfügen').press('Enter')
    await page.keyboard.type('https://w')
    await page.keyboard.press('Escape')
    await findOpener(page, 'Link einfügen').press('Enter')
    await expect(field).toHaveValue('https://w')
    await waitForDrawing(page)
    await expect(field).toBeVisible()
  })

  test('begins at its title if the window is too low for both', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 150 })
    await openPage(page, '/drafts')
    await findOpener(page, 'Link einfügen').press('Enter')
    await expect(findTask(page).getByRole('heading')).toBeFocused()
    await expect(findTask(page).getByRole('heading')).toBeInViewport({ ratio: 0.99 })
  })
})

test('the first press of the Escape key closes only the name of the cross', async ({ page }) => {
  await openPage(page, '/drafts')
  const dialog = findQuestion(page)
  await findOpener(page, 'Entwurf löschen').press('Enter')
  const cross = dialog.locator('.dialog-close')
  await cross.focus()
  await expect(page.locator('.tooltip:popover-open')).toHaveText('Schließen')
  await page.keyboard.press('Escape')
  await expect(page.locator('.tooltip:popover-open')).toHaveCount(0)
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('a dialog that people open in a popover gives the focus to the button of the popover', async ({
  page,
}) => {
  await openPage(page, '/drafts')
  const button = page.getByRole('button', { name: 'Schrift einstellen' })
  const popover = page.getByRole('group', { name: 'Schrift einstellen' })
  await button.press('Enter')
  await popover.getByRole('button', { name: 'Alles verwerfen' }).press('Enter')
  await expect(findQuestion(page)).toBeVisible()
  await expect(popover).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(findQuestion(page)).toBeHidden()
  await expect(button).toBeFocused()
})

test('a dialog at the end of a session opens by itself, and the Escape key keeps people signed in', async ({
  page,
}) => {
  await openPage(page, '/drafts?idle')
  const dialog = page.getByRole('dialog', { name: 'Bist du noch da?' })
  await expect(findButton(dialog, 'Angemeldet bleiben')).toBeFocused()
  await expect(dialog.getByRole('button')).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})
