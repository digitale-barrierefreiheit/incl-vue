/**
 * Checks Tabs in a real browser: what people see before and after the scripts have arrived, where links,
 * „Zurück“ and the Tab key lead, and that nobody loses the place where they read when the window gets narrow or
 * wide.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test, waitForDrawing } from './pages.ts'
import { expectTop, scrollUntil } from './places.ts'

/**
 * Width of a window in which the names of all sections have room beside each other.
 */
const WIDE = 1280

/**
 * Width of a window in which the names are links above all sections.
 */
const NARROW = 400

/**
 * Titles of all sections.
 */
const TITLES = [
  'Mehr Kontrast auf dem Mac',
  'Mehr Kontrast auf dem iPhone',
  'Mehr Kontrast auf Android',
  'Mehr Kontrast unter Windows',
]

/**
 * Finds the tab of a section.
 *
 * @param page - Page of the test app.
 * @param name - Name of the section.
 * @returns The tab.
 */
function findTab(page: Page, name: string): Locator {
  return page.getByRole('tab', { name, exact: true })
}

/**
 * Finds the titles of the sections that people see.
 *
 * @param page - Page of the test app.
 * @returns The titles.
 */
function findTitles(page: Page): Locator {
  return page.getByRole('heading', { level: 3 })
}

/**
 * Finds a step of the instructions for Android.
 *
 * @param page - Page of the test app.
 * @param step - Number of the step.
 * @returns Its paragraph.
 */
function findStep(page: Page, step: number): Locator {
  return page.locator('#android p', { hasText: `Schritt ${step}:` })
}

/**
 * Changes the width of the window and waits until the Tabs have followed.
 *
 * @param page - Page of the test app.
 * @param width - The other width.
 */
async function changeWidth(page: Page, width: number): Promise<void> {
  const { height } = page.viewportSize()!
  await page.setViewportSize({ width, height })
  const role = width === WIDE ? 'tablist' : 'list'
  await expect(page.getByRole(role, { name: 'Dein Gerät' })).toBeVisible()
  await waitForDrawing(page)
}

test('the first section shows before the scripts arrive, and nothing moves then', async ({
  page,
}) => {
  const letScriptsArrive = await openBeforeScripts(page, '/instructions')
  const title = findTitles(page)
  await expect(title).toHaveText(['Mehr Kontrast auf dem Mac'])
  const place = await title.boundingBox()
  await letScriptsArrive()
  await expect(findTab(page, 'Mac')).toHaveAttribute('aria-selected', 'true')
  await expect(title).toHaveText(['Mehr Kontrast auf dem Mac'])
  expect(await title.boundingBox()).toEqual(place)
})

test('the Tab key leads from the chosen name to its section, and on to the links in it', async ({
  page,
}) => {
  await openPage(page, '/instructions')
  await findTab(page, 'Mac').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(findTab(page, 'Windows')).toBeFocused()
  await expect(findTitles(page)).toHaveText(['Mehr Kontrast unter Windows'])
  const section = page.getByRole('tabpanel', { name: 'Windows' })
  await page.keyboard.press('Tab')
  await expect(section).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(section.getByRole('link').first()).toBeFocused()
  for (const place of [section, findTab(page, 'Windows')]) {
    await page.keyboard.press('Shift+Tab')
    await expect(place).toBeFocused()
  }
  await page.keyboard.press('Shift+Tab')
  await expect(page.getByRole('link', { name: 'die Schrift vergrößern' })).toBeFocused()
})

test('a link leads to a title in a closed section', async ({ page }) => {
  await openPage(page, '/instructions')
  await page.getByRole('link', { name: 'die Schrift vergrößern' }).click()
  await expect(findTab(page, 'iPhone')).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('heading', { name: 'Größere Schrift' })).toBeInViewport({ ratio: 1 })
  await expect(page.getByText('auf dem Gerät „iPhone“')).toBeVisible()
})

test('a link on another page leads to a section, with the focus on its title', async ({ page }) => {
  await openPage(page, '/')
  await page.getByRole('link', { name: 'Mehr Kontrast auf Android' }).click()
  await expect(findTitles(page)).toHaveText(['Mehr Kontrast auf Android'])
  await expect(findTitles(page)).toBeFocused()
  await expect(findTitles(page)).toBeInViewport({ ratio: 1 })
})

test('a chosen section is still open after people have loaded the page anew, or come back to it', async ({
  page,
}) => {
  await openPage(page, '/instructions')
  await findTab(page, 'Android').click()
  await expect(page).toHaveURL('/instructions#android')
  await page.reload()
  await expect(findTab(page, 'Android')).toHaveAttribute('aria-selected', 'true')

  const link = findStep(page, 8).getByRole('link')
  await link.click()
  await expect(page).toHaveURL('/guide/zahlen?step=8')
  await page.goBack()
  await expect(findTitles(page)).toHaveText(['Mehr Kontrast auf Android'])
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport({ ratio: 1 })
})

test.describe('when the window gets narrow and wide again', () => {
  test.use({ viewport: { width: WIDE, height: 500 } })

  test('the names become links above all sections, and tabs again', async ({ page }) => {
    await openPage(page, '/instructions')
    await changeWidth(page, NARROW)
    await expect(findTitles(page)).toHaveText(TITLES)
    await changeWidth(page, WIDE)
    await expect(findTitles(page)).toHaveText(['Mehr Kontrast auf dem Mac'])
  })

  test('the paragraph that people read stays in its place', async ({ page }) => {
    await openPage(page, '/instructions')
    await findTab(page, 'Android').click()
    await scrollUntil(findStep(page, 3), 8)
    for (const width of [NARROW, WIDE]) {
      await changeWidth(page, width)
      await expectTop(findStep(page, 3), 8)
    }
    await expect(findTab(page, 'Android')).toHaveAttribute('aria-selected', 'true')
  })

  test('the focus comes along from a name to its section', async ({ page }) => {
    await openPage(page, '/instructions')
    await findTab(page, 'iPhone').click()
    await page.keyboard.press('ArrowRight')
    await changeWidth(page, NARROW)
    await expect(page.getByRole('group', { name: 'Android' })).toBeFocused()
    await expect(page.getByRole('heading', { name: 'Mehr Kontrast auf Android' })).toBeInViewport()
    await page.keyboard.press('Tab')
    await expect(findStep(page, 1).getByRole('link')).toBeFocused()
  })

  test('the beginning of the page stays in view, also after something has appeared there', async ({
    page,
  }) => {
    await page.setViewportSize({ width: WIDE, height: 1200 })
    await openPage(page, '/instructions')
    await page.getByRole('heading', { level: 1 }).evaluate((title) => {
      title.insertAdjacentHTML('beforebegin', '<p style="block-size: 20rem">Neu</p>')
    })
    await waitForDrawing(page)
    await changeWidth(page, NARROW)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the names are links above all sections', async ({ page }) => {
    await page.goto('/instructions')
    await expect(findTitles(page)).toHaveText(TITLES)
    await page
      .getByRole('list', { name: 'Dein Gerät' })
      .getByRole('link', { name: 'Windows' })
      .click()
    await expect(page).toHaveURL('/instructions#windows')
    await expect(page.getByRole('heading', { name: 'Mehr Kontrast unter Windows' })).toBeInViewport(
      {
        ratio: 1,
      },
    )
  })
})
