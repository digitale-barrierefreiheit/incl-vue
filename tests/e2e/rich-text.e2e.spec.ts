/**
 * Checks how people write a longer text with headings, lists and links: with keys and with buttons, before and after the
 * scripts of the editor have arrived, and without them.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test } from './pages.ts'
import { clickInPlace, measureScroll, measureTop } from './places.ts'

/**
 * Finds the text of the post, which is a plain text area until the scripts have arrived.
 *
 * @param page - Page with the post.
 * @returns The field in which people write.
 */
function findText(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Text des Beitrags' })
}

/**
 * Finds the note about the post, whose toolbar shows symbols alone.
 *
 * @param page - Page with the post.
 * @returns The field in which people write.
 */
function findNote(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Notiz für die Redaktion' })
}

/**
 * Finds the toolbar of a text.
 *
 * @param text - Field in which people write.
 * @returns The toolbar right above it.
 */
function findToolbar(text: Locator): Locator {
  return text.locator('xpath=preceding-sibling::*[@role="group"]')
}

/**
 * Finds a button above the text of the post.
 *
 * @param page - Page with the post.
 * @param name - Word on the button.
 * @returns The button as people see it.
 */
function findButton(page: Page, name: string): Locator {
  return findToolbar(findText(page)).getByText(name, { exact: true })
}

/**
 * Finds the text area that sends the text of the post along with the form.
 *
 * @param page - Page with the post.
 * @returns The text area, which nobody sees once the scripts have arrived.
 */
function findSentText(page: Page): Locator {
  return page.locator('textarea[name="text"]')
}

/**
 * Finds the dialog that asks for a link.
 *
 * @param page - Page with the post.
 * @returns The dialog.
 */
function findLinkDialog(page: Page): Locator {
  return page.getByRole('dialog', { name: 'Link einfügen' })
}

/**
 * Waits until both texts of the page have taken the place of their text areas.
 *
 * @param page - Page with the post.
 */
async function waitForEditors(page: Page): Promise<void> {
  await expect(page.locator('.rich-text-editor-text')).toHaveCount(2)
}

/**
 * Opens the page with the post and waits until people can write there.
 *
 * @param page - Tab of the browser.
 * @param path - Path of the page.
 */
async function openPost(page: Page, path = '/post'): Promise<void> {
  await openPage(page, path)
  await waitForEditors(page)
}

/**
 * Reads the scripts that a page has loaded so far.
 *
 * @param page - Page of the test app.
 * @returns The code of all scripts.
 */
function readScripts(page: Page): Promise<string> {
  return page.evaluate(async () => {
    const files = performance.getEntriesByType('resource').map(({ name }) => name)
    const scripts = files.filter((file) => file.endsWith('.js'))
    const codes = scripts.map(async (script) => (await fetch(script)).text())
    return (await Promise.all(codes)).join('\n')
  })
}

/**
 * Measures how much room lies between the toolbar and the line in which people write.
 *
 * @param text - Field in which people write.
 * @returns The distance in pixels. It is negative if the toolbar covers something of the line.
 */
function measureRoomAboveCaret(text: Locator): Promise<number> {
  return text.evaluate((field) => {
    const line = window.getSelection()!.focusNode!
    const paragraph = line instanceof Element ? line : line.parentElement!
    const bar = field.previousElementSibling!
    return paragraph.getBoundingClientRect().top - bar.getBoundingClientRect().bottom
  })
}

test.describe('the scripts of the editor', () => {
  test('put it in the place of its text area, and nothing on the page moves', async ({ page }) => {
    const letScriptsArrive = await openBeforeScripts(page, '/post')
    const below = page.getByRole('button', { name: 'Beitrag speichern' })
    const top = await measureTop(below)
    await letScriptsArrive()
    await waitForEditors(page)
    expect(await measureTop(below)).toBe(top)
  })

  test('let people go on where they have begun to write before', async ({ page }) => {
    const letScriptsArrive = await openBeforeScripts(page, '/post')
    await findSentText(page).fill('Der Apfelbaum.')
    await page.keyboard.press('ArrowLeft')
    await letScriptsArrive()
    await waitForEditors(page)
    await expect(findText(page)).toBeFocused()
    await page.keyboard.type(' blüht')
    await expect(findSentText(page)).toHaveValue('<p>Der Apfelbaum blüht.</p>')
  })

  test('come only where an editor stands on the page', async ({ page }) => {
    await openPage(page, '/form')
    await page.waitForLoadState('networkidle')
    expect(await readScripts(page)).not.toContain('ProseMirror')
    await openPost(page)
    expect(await readScripts(page)).toContain('ProseMirror')
  })
})

test.describe('people who write', () => {
  test('make headings, lists and bold words with keys, and the form sends them', async ({
    page,
  }) => {
    await openPost(page)
    await findText(page).click()
    await page.keyboard.press('Shift+Alt+Digit2')
    await page.keyboard.type('Unser Garten')
    await page.keyboard.press('Enter')
    await page.keyboard.type('Bring ')
    await page.keyboard.press('ControlOrMeta+b')
    await page.keyboard.type('Handschuhe')
    await page.keyboard.press('ControlOrMeta+b')
    await page.keyboard.type(' mit.')
    await page.keyboard.press('Enter')
    await page.keyboard.press('ControlOrMeta+Shift+Digit8')
    await page.keyboard.type('Spaten')
    await page.keyboard.press('Enter')
    await page.keyboard.type('Eimer')
    await expect(findSentText(page)).toHaveValue(
      '<h2>Unser Garten</h2><p>Bring <strong>Handschuhe</strong> mit.</p><ul><li><p>Spaten</p></li><li><p>Eimer</p></li></ul>',
    )
  })

  test('stay in the text with their marked words when they click a button', async ({ page }) => {
    await openPost(page)
    await findText(page).click()
    await page.keyboard.type('Komm vorbei!')
    await page.keyboard.press('Shift+Home')
    await findButton(page, 'Fett').click()
    await expect(findText(page)).toBeFocused()
    await expect(findToolbar(findText(page)).getByRole('checkbox', { name: 'Fett' })).toBeChecked()
    await expect(findToolbar(findText(page)).getByRole('status')).toHaveText(
      '„Fett“ ist eingeschaltet.',
    )
    await page.keyboard.type('Wir feiern.')
    await expect(findSentText(page)).toHaveValue('<p><strong>Wir feiern.</strong></p>')
  })

  test('learn why a button does nothing, and keep on writing', async ({ page }) => {
    await openPost(page)
    await findText(page).click()
    await page.keyboard.press('Shift+Alt+Digit2')
    await clickInPlace(findButton(page, 'Fett'))
    await expect(page.getByText('Überschriften sind immer fett.')).toBeVisible()
    await expect(findText(page)).toBeFocused()
    await page.keyboard.type('Unser Garten')
    await expect(findSentText(page)).toHaveValue('<h2>Unser Garten</h2>')
  })

  test('leave the text with the Tab key', async ({ page }) => {
    await openPost(page)
    await findText(page).focus()
    await page.keyboard.press('Tab')
    await expect(page.locator('summary', { hasText: /^\s*Tastenkürzel/ })).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(findText(page)).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(
      findToolbar(findText(page)).getByRole('checkbox', { name: 'Nummerierung' }),
    ).toBeFocused()
  })

  test('reach the symbols with Alt+F10, and the Escape key first closes the name of one', async ({
    page,
  }) => {
    await openPost(page)
    await findNote(page).focus()
    await page.keyboard.press('Alt+F10')
    const button = findToolbar(findNote(page)).getByRole('button', { name: 'Rückgängig' })
    const name = page.locator('.tooltip:popover-open')
    await expect(button).toBeFocused()
    await expect(name).toHaveText('Rückgängig')
    await page.keyboard.press('Escape')
    await expect(name).toHaveCount(0)
    await expect(button).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(findNote(page)).toBeFocused()
  })

  test('get into the text with a click on its label', async ({ page }) => {
    await openPost(page)
    await page.locator('label', { hasText: 'Text des Beitrags' }).click()
    await expect(findText(page)).toBeFocused()
  })

  test('always see the line in which they write, although the toolbar stays in view', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await openPost(page)
    await findText(page).click()
    for (let line = 1; line <= 30; line += 1) {
      await page.keyboard.type(`Zeile ${line}`)
      await page.keyboard.press('Enter')
    }
    expect(await measureScroll(page)).toBeGreaterThan(0)
    await expect(findToolbar(findText(page))).toBeInViewport({ ratio: 0.99 })
    for (let line = 30; line > 1; line -= 1) {
      await page.keyboard.press('ArrowUp')
      expect(await measureRoomAboveCaret(findText(page))).toBeGreaterThanOrEqual(0)
    }
  })

  test('find their text again when they come back to the page', async ({ page }) => {
    await openPost(page)
    await findText(page).click()
    await page.keyboard.type('Der Apfelbaum blüht.')
    await expect(findSentText(page)).toHaveValue('<p>Der Apfelbaum blüht.</p>')
    await page.goto('/form')
    await page.goBack()
    await waitForEditors(page)
    await expect(findText(page)).toHaveText('Der Apfelbaum blüht.')
  })

  test('paste a heading as one of their own', async ({ page }) => {
    await openPost(page)
    await page.getByRole('heading', { level: 1 }).click({ clickCount: 3 })
    await page.keyboard.press('ControlOrMeta+c')
    await findText(page).click()
    await page.keyboard.press('ControlOrMeta+v')
    await expect(findSentText(page)).toHaveValue('<h2>Beitrag schreiben</h2>')
  })
})

test.describe('the dialog for links', () => {
  test('makes a link of marked words and gives the focus back to the text', async ({ page }) => {
    await openPost(page)
    await findText(page).click()
    await page.keyboard.type('Satzung')
    await page.keyboard.press('Shift+Home')
    await page.keyboard.press('ControlOrMeta+k')
    const address = findLinkDialog(page).getByRole('textbox', { name: 'Adresse der Seite' })
    await expect(address).toBeFocused()
    await expect(findLinkDialog(page).getByRole('textbox', { name: 'Linktext' })).toHaveValue(
      'Satzung',
    )
    await address.fill('example.org/satzung')
    await page.keyboard.press('Enter')
    await expect(findLinkDialog(page)).toBeHidden()
    await expect(findText(page)).toBeFocused()
    await page.keyboard.type(' lesen')
    await expect(findSentText(page)).toHaveValue(
      '<p><a href="https://example.org/satzung">Satzung</a> lesen</p>',
    )
  })

  test('changes nothing with the Escape key, and people go on where they were', async ({
    page,
  }) => {
    await openPost(page)
    await findText(page).click()
    await page.keyboard.type('Komm vorbei!')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ControlOrMeta+k')
    await expect(findLinkDialog(page)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(findLinkDialog(page)).toBeHidden()
    await expect(findText(page)).toBeFocused()
    await page.keyboard.type(' und iss mit')
    await expect(findSentText(page)).toHaveValue('<p>Komm vorbei und iss mit!</p>')
  })
})

test('the link of the error summary leads into the text and shows its label', async ({ page }) => {
  await openPost(page, '/post?sent')
  await page.getByRole('link', { name: 'Schreib den Text deines Beitrags.' }).click()
  await expect(findText(page)).toBeFocused()
  await expect(page.locator('label', { hasText: 'Text des Beitrags' })).toBeInViewport({ ratio: 1 })
  await expect(findText(page)).toHaveAccessibleDescription(
    'Gib jedem Abschnitt eine Überschrift. Fehler: Schreib den Text deines Beitrags.',
  )
})

test('an older text says what it would lose, and stays as it is until people change it', async ({
  page,
}) => {
  await openPost(page, '/post?older')
  await expect(page.locator('.notice')).toBeVisible()
  expect(await measureScroll(page)).toBe(0)
  await expect(findSentText(page)).toHaveValue(/<img/)
  await findText(page).getByText('Komm vorbei!').click()
  await expect(findSentText(page)).toHaveValue(/<img/)
  await page.keyboard.press('End')
  await page.keyboard.type(' Bald!')
  await expect(findSentText(page)).toHaveValue(
    '<h2>Unser Garten</h2><p>Der Apfelbaum blüht.</p><p>Komm vorbei! Bald!</p>',
  )
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('people write in a text area and send it', async ({ page }) => {
    await page.goto('/post')
    await expect(page.getByRole('group', { name: 'Text gestalten' })).toHaveCount(0)
    await page.getByRole('textbox', { name: 'Titel' }).fill('Garten')
    await findText(page).fill('Der Apfelbaum blüht.')
    await page.getByRole('button', { name: 'Beitrag speichern' }).click()
    await expect(page).toHaveURL('/post?title=Garten&text=Der+Apfelbaum+bl%C3%BCht.&note=')
  })
})
