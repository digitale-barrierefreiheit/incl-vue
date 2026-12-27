/**
 * Checks trees in a real browser: which branches are open before and after the scripts have arrived, how people get
 * through a tree with the keyboard, and where links lead.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openByApp, openPage, test, waitForDrawing } from './pages.ts'

/**
 * Finds the title of a branch.
 *
 * @param page - Page of the test app.
 * @param words - Words of the title.
 * @returns The title.
 */
function findTitle(page: Page, words: string): Locator {
  return page.locator('.tree-title').filter({ hasText: new RegExp(`^\\s*${words}\\s*$`) })
}

/**
 * Expects which branches of a tree are open.
 *
 * @param page - Page of the test app.
 * @param tree - Id of the tree.
 * @param titles - Titles of the open branches in the order of the page.
 */
async function expectOpen(page: Page, tree: string, titles: string[]): Promise<void> {
  const open = page.locator(`#${tree} .tree-branch[open] > .tree-title`)
  await expect(open).toHaveText(titles)
}

/**
 * Expects which entries and titles of the papers are marked.
 *
 * @param page - Page of the test app.
 * @param words - Words of each in the order of the page.
 */
async function expectMarks(page: Page, words: string[]): Promise<void> {
  await expect(page.locator('#papers [aria-current="true"]')).toHaveText(words)
  await expect(page.locator('#papers [aria-current]')).toHaveCount(words.length)
}

/**
 * Tells where the focus is.
 *
 * @param page - Page of the test app.
 * @returns The first words of the element with the focus.
 */
function readFocus(page: Page): Promise<string> {
  return page.evaluate(() => document.activeElement!.textContent.split('(')[0]!.trim())
}

/**
 * Waits until the fonts of a page have arrived. Not every browser tells that with `document.fonts.ready` while the
 * scripts of the page are still on their way.
 *
 * @param page - Page of the test app.
 */
async function waitForFonts(page: Page): Promise<void> {
  const listStates = () => [...document.fonts].map(({ status }) => status)
  await expect.poll(() => page.evaluate(listStates)).not.toContain('loading')
}

test('the branches around the current entry are open from the start, elsewhere the first branch', async ({
  page,
}) => {
  const letScriptsArrive = await openBeforeScripts(page, '/files?paper=short')
  for (const when of [undefined, letScriptsArrive]) {
    await when?.()
    await expectOpen(page, 'papers', ['Presse', 'Texte über uns'])
    await expectMarks(page, ['Presse', 'Texte über uns', 'Kurzer Text über uns'])
    await expectOpen(page, 'logos', ['Logo mit Namen'])
    await expectOpen(page, 'motifs', ['Fotos'])
  }
})

test('nothing moves when the scripts arrive', async ({ page }) => {
  const letScriptsArrive = await openBeforeScripts(page, '/files?paper=impact')
  await waitForFonts(page)
  const places = () =>
    page
      .locator('.tree-title, .tree-entry')
      .evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().top))
  const before = await places()
  await letScriptsArrive()
  await waitForDrawing(page)
  expect(await places()).toEqual(before)
})

test('a chosen entry shows beside the tree, keeps the focus and takes the mark', async ({
  page,
}) => {
  await openPage(page, '/files')
  await expectOpen(page, 'papers', [])
  await expectMarks(page, ['Alle Unterlagen'])
  await findTitle(page, 'Verein').click()
  const entry = page.getByRole('link', { name: 'Beitragsordnung' })
  await entry.press('Enter')
  await expect(page.getByRole('heading', { level: 3 })).toHaveText('Beitragsordnung')
  await expectMarks(page, ['Verein', 'Beitragsordnung'])
  await expectOpen(page, 'papers', ['Verein'])
  await expect(entry).toBeFocused()
  await findTitle(page, 'Verein').click()
  await expect(entry).toBeHidden()
  await expect(findTitle(page, 'Verein')).toHaveAttribute('aria-current', 'true')
})

test('a branch opens when the app shows an entry in it, and every other one stays as it is', async ({
  page,
}) => {
  await openPage(page, '/files?paper=statute')
  await openByApp(page, '/files?paper=long')
  await expectOpen(page, 'papers', ['Verein', 'Presse', 'Texte über uns'])
  await expectMarks(page, ['Presse', 'Texte über uns', 'Langer Text über uns'])
  await page.goBack()
  await expectMarks(page, ['Verein', 'Satzung'])
  await expectOpen(page, 'papers', ['Verein', 'Presse', 'Texte über uns'])
})

test('the keyboard opens and closes a branch, and the Tab key passes what is closed', async ({
  page,
}) => {
  await openPage(page, '/files?paper=statute')
  const title = findTitle(page, 'Bildmarke')
  await title.focus()
  for (const key of ['Enter', 'Space']) {
    await page.keyboard.press(key)
    await expectOpen(page, 'logos', ['Logo mit Namen', 'Bildmarke'])
    await expect(title).toBeFocused()
    await page.keyboard.press(key)
    await expectOpen(page, 'logos', ['Logo mit Namen'])
  }
  await page.keyboard.press('Enter')
  const stops: string[] = []
  for (let step = 0; step < 3; step++) {
    await page.keyboard.press('Tab')
    stops.push(await readFocus(page))
  }
  expect(stops).toEqual(['Bildmarke für helle Flächen', 'Einfarbige Fassungen', 'Eigene Dateien'])
})

test('a held Enter key opens a branch once', async ({ page }) => {
  await openPage(page, '/files')
  const title = findTitle(page, 'Bildmarke')
  await title.focus()
  const openings = await title.evaluateHandle((summary) => {
    const seen = { count: 0 }
    new MutationObserver((changes) => {
      seen.count += changes.filter(({ oldValue }) => oldValue === null).length
    }).observe(summary.parentElement!, { attributeFilter: ['open'], attributeOldValue: true })
    return seen
  })
  for (let press = 0; press < 20; press++) await page.keyboard.down('Enter')
  await page.keyboard.up('Enter')
  await waitForDrawing(page)
  expect(await openings.evaluate(({ count }) => count)).toBe(1)
  await expectOpen(page, 'logos', ['Logo mit Namen', 'Bildmarke'])
})

test('a branch tells the app whether it is open', async ({ page }) => {
  await openPage(page, '/files')
  const note = page.getByText('Du darfst alle Motive frei verwenden.')
  await expect(note).toBeHidden()
  await findTitle(page, 'Aus der Bildmarke').click()
  await expect(note).toBeVisible()
  await findTitle(page, 'Aus der Bildmarke').click()
  await expect(note).toBeHidden()
})

test.describe('a link into a closed branch inside another one', () => {
  test.use({ viewport: { width: 1280, height: 500 } })

  /**
   * Expects that both branches are open and that people see the title and the first entry.
   *
   * @param page - Page of the test app.
   */
  async function expectShown(page: Page): Promise<void> {
    await expectOpen(page, 'logos', ['Logo mit Namen', 'Bildmarke', 'Einfarbige Fassungen'])
    await expect(findTitle(page, 'Einfarbige Fassungen')).toBeInViewport({ ratio: 0.95 })
    await expect(page.locator('#one-color a').first()).toBeInViewport({ ratio: 0.95 })
  }

  test('on the same page', async ({ page }) => {
    await openPage(page, '/files')
    await page.getByRole('link', { name: 'einfarbige Fassungen' }).click()
    await expectShown(page)
    await page.keyboard.press('Tab')
    expect(await readFocus(page)).toBe('Bildmarke in Blau')
  })

  test('in the address when the page opens', async ({ page }) => {
    await openPage(page, '/files#one-color')
    await expectShown(page)
  })

  test('on another page of the app, with the focus on the title of the branch', async ({
    page,
  }) => {
    await openPage(page, '/')
    await openByApp(page, '/files#one-color')
    await expectShown(page)
    await expect(findTitle(page, 'Einfarbige Fassungen')).toBeFocused()
  })
})

test('a branch stays as people have left it before the scripts arrive', async ({ page }) => {
  const letScriptsArrive = await openBeforeScripts(page, '/files?paper=statute')
  await findTitle(page, 'Verein').press('Enter')
  await findTitle(page, 'Bildmarke').press('Enter')
  await letScriptsArrive()
  await waitForDrawing(page)
  await expectOpen(page, 'papers', [])
  await expectOpen(page, 'logos', ['Logo mit Namen', 'Bildmarke'])
})

test('screen readers get lists in lists, and titles that say whether their branch is open', async ({
  page,
}) => {
  await openPage(page, '/files?paper=statute')
  await expect(page.getByRole('list', { name: 'Unterlagen' })).toMatchAriaSnapshot(`
    - list "Unterlagen":
      - listitem:
        - link "Alle Unterlagen"
      - listitem:
        - group:
          - text: Verein
          - list:
            - listitem:
              - link "Satzung"
            - listitem:
              - link "Beitragsordnung"
            - listitem:
              - group: Datenschutz
      - listitem:
        - group: Presse
  `)
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('people open and close every branch and see where they are', async ({ page }) => {
    await page.goto('/files?paper=short')
    await expectMarks(page, ['Presse', 'Texte über uns', 'Kurzer Text über uns'])
    await findTitle(page, 'Texte über uns').click()
    await findTitle(page, 'Verein').click()
    await findTitle(page, 'Datenschutz').click()
    await expectOpen(page, 'papers', ['Verein', 'Datenschutz', 'Presse'])
    await page.getByRole('link', { name: 'Satzung' }).click()
    await expect(page.getByRole('heading', { level: 3 })).toHaveText('Satzung')
    await expectOpen(page, 'papers', ['Verein'])
  })
})
