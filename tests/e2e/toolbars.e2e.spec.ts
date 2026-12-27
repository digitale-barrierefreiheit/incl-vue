/**
 * Checks that people stay in their text while they use the buttons above it, and that they find their way between both
 * with the keyboard.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openPage, test } from './pages.ts'
import { measureTop } from './places.ts'

/**
 * Finds the toolbar above the text field.
 *
 * @param page - Page with toolbars.
 * @returns The toolbar.
 */
function findToolbar(page: Page): Locator {
  return page.getByRole('group', { name: 'Text gestalten' })
}

/**
 * Finds the recipe below the ribbon.
 *
 * @param page - Page with the ribbon.
 * @returns The text.
 */
function findRecipe(page: Page): Locator {
  return page.getByRole('textbox', { name: 'Rezept' })
}

/**
 * Finds a tab of the ribbon.
 *
 * @param page - Page with the ribbon.
 * @param name - Name of the tab.
 * @returns The tab.
 */
function findTab(page: Page, name: string): Locator {
  return page.getByRole('tab', { name })
}

/**
 * Selects the word „Milch“ in the recipe.
 *
 * @param page - Page with the ribbon.
 */
async function selectWord(page: Page): Promise<void> {
  await findRecipe(page).evaluate((recipe) => {
    const words = recipe.querySelector('p')!.firstChild!
    recipe.focus()
    window.getSelection()!.setBaseAndExtent(words, 12, words, 17)
  })
}

/**
 * Reads what people have selected.
 *
 * @param page - Page with the ribbon.
 * @returns The selected words.
 */
function readSelection(page: Page): Promise<string> {
  return page.evaluate(() => window.getSelection()!.toString())
}

test.describe('a toolbar', () => {
  test('leaves the focus in the text when people click a button or right beside it', async ({
    page,
  }) => {
    await openPage(page, '/editor')
    const text = page.getByRole('textbox', { name: 'Einladung' })
    await text.click()
    await findToolbar(page).getByText('Kursiv').click()
    await expect(findToolbar(page).getByRole('checkbox', { name: 'Kursiv' })).toBeChecked()
    await expect(text).toBeFocused()
    await findToolbar(page).click({ position: { x: 3, y: 3 } })
    await expect(text).toBeFocused()
    await page.keyboard.type('Komm auch!')
    await expect(text).toHaveValue(/Komm auch!/)
  })

  test('says why a gray button does nothing, and closes the reason with the Escape key', async ({
    page,
  }) => {
    await openPage(page, '/editor')
    const button = findToolbar(page).getByRole('button', { name: 'Wiederholen' })
    await button.press('Enter')
    const reason = page.locator('.popover', { hasText: 'Es gibt nichts zu wiederholen.' })
    await expect(reason).toBeVisible()
    await expect(button).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(reason).toBeHidden()
  })

  test('says what has changed after „Rückgängig“, also twice', async ({ page }) => {
    await openPage(page, '/editor')
    const line = findToolbar(page).getByRole('status')
    const undo = findToolbar(page).getByRole('button', { name: 'Rückgängig' })
    for (let time = 0; time < 2; time += 1) {
      await undo.press('Enter')
      await expect(line).toBeEmpty()
      await expect(line).toHaveText('„Fett“ ist wieder ausgeschaltet.')
    }
  })
})

test.describe('a ribbon', () => {
  test('changes its toolbar with a click, and the text keeps its place, focus and selection', async ({
    page,
  }) => {
    await openPage(page, '/editor')
    await selectWord(page)
    const top = await measureTop(findRecipe(page))
    await findTab(page, 'Einfügen').click()
    await expect(page.getByRole('tabpanel', { name: 'Einfügen' })).toBeVisible()
    expect(await measureTop(findRecipe(page))).toBe(top)
    await expect(findRecipe(page)).toBeFocused()
    expect(await readSelection(page)).toBe('Milch')
  })

  test('leads to its open tab with Alt+F10 and back into the text with the Escape key', async ({
    page,
  }) => {
    await openPage(page, '/editor')
    await selectWord(page)
    await page.keyboard.press('Alt+F10')
    await expect(findTab(page, 'Start')).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(findTab(page, 'Einfügen')).toBeFocused()
    await expect(findTab(page, 'Einfügen')).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Escape')
    await expect(findRecipe(page)).toBeFocused()
    expect(await readSelection(page)).toBe('Milch')
  })

  test('has a link that leads past all buttons into the text', async ({ page }) => {
    await openPage(page, '/editor')
    const link = page.getByRole('link', { name: 'Zum Text springen' })
    await link.focus()
    await expect(link).toBeInViewport({ ratio: 0.99 })
    await page.keyboard.press('Enter')
    await expect(findRecipe(page)).toBeFocused()
  })

  test('keeps the buttons of a closed toolbar from the keyboard', async ({ page }) => {
    await openPage(page, '/editor')
    await findTab(page, 'Start').focus()
    const names: string[] = []
    while (!(await findRecipe(page).evaluate((recipe) => recipe === document.activeElement))) {
      await page.keyboard.press('Tab')
      names.push(await page.evaluate(() => document.activeElement!.textContent!.trim()))
    }
    expect(names).toHaveLength(4)
    expect(names.join()).not.toContain('Bild')
  })
})
