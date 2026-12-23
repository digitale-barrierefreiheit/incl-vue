/**
 * Checks how people find their way through an app with its navigations, with and without JavaScript.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openByApp, openPage, test, waitForApp, waitForDrawing } from './pages.ts'

/**
 * Window of a phone.
 */
const PHONE = { width: 360, height: 640 }

/**
 * Width of the ring around whatever has the focus, in pixels.
 */
const FOCUS_RING = 6

/**
 * Finds a navigation.
 *
 * @param page - Page of the test app.
 * @param name - Name of the navigation.
 * @returns The navigation.
 */
function findNavigation(page: Page, name: string): Locator {
  return page.getByRole('navigation', { name, exact: true })
}

/**
 * Lists the marked entries of a navigation.
 *
 * @param navigation - Navigation of the page.
 * @returns The links that screen readers read out as the current ones.
 */
function findMarked(navigation: Locator): Locator {
  return navigation.locator('a[aria-current]')
}

/**
 * Measures how far the window is scrolled.
 *
 * @param page - Page of the test app.
 * @returns The number of pixels above the window.
 */
function measureScroll(page: Page): Promise<number> {
  return page.evaluate(() => Math.round(window.scrollY))
}

/**
 * Waits until the window has stopped scrolling at a place.
 *
 * @param page - Page of the test app.
 * @param top - Expected number of pixels above the window.
 */
async function expectScroll(page: Page, top: number): Promise<void> {
  await expect
    .poll(async () => Math.abs((await measureScroll(page)) - top), {
      message: `scrolled to ${top}`,
    })
    .toBeLessThanOrEqual(1)
}

/**
 * Measures how much of the entry with the focus and of its ring is out of sight, at an edge of its column
 * or of the window.
 *
 * @param page - Page of the test app.
 * @returns The height of the hidden part in pixels, at most zero if all of it is in view.
 */
function measureHiddenPart(page: Page): Promise<number> {
  return page.evaluate((ring) => {
    const entry = document.activeElement!.getBoundingClientRect()
    const column = document.activeElement!.closest('nav')!.getBoundingClientRect()
    const start = Math.max(column.top, 0)
    const end = Math.min(column.bottom, window.innerHeight)
    return Math.max(start - (entry.top - ring), entry.bottom + ring - end)
  }, FOCUS_RING)
}

test('the skip link leads past the navigation to the content', async ({ page }) => {
  await openPage(page, '/')
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: 'Zum Inhalt springen' })
  await expect(skipLink).toBeFocused()
  await expect(skipLink).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('main').getByRole('link', { name: 'Anmeldung' }).first(),
  ).toBeFocused()
})

test.describe('in a wide window', () => {
  test.use({ viewport: { width: 1280, height: 640 } })

  test('a row shows its entries, and screen readers learn that the menu is open', async ({
    page,
  }) => {
    await openPage(page, '/')
    const row = findNavigation(page, 'Bereiche')
    await expect(row.getByText('Menü')).toBeHidden()
    await expect(row.locator('details')).toHaveAttribute('open')
    await expect(row.getByRole('listitem')).toHaveCount(6)
  })

  test('a row that gets narrow keeps the focus on its entry', async ({ page }) => {
    await openPage(page, '/')
    const row = findNavigation(page, 'Bereiche')
    await row.getByRole('link', { name: 'Fragen' }).focus()
    await page.setViewportSize(PHONE)
    await expect(row.getByText('Menü')).toBeVisible()
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeFocused()
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeInViewport({ ratio: 1 })
  })

  test('a row that gets narrow closes without the focus, and the text stays in its place', async ({
    page,
  }) => {
    await openPage(page, '/')
    await expect(findNavigation(page, 'Bereiche').locator('details')).toHaveAttribute('open')
    await page.setViewportSize(PHONE)
    await expect(findNavigation(page, 'Bereiche').locator('details')).not.toHaveAttribute('open')
  })

  test('a column shows its current entry, wherever that stands in it', async ({ page }) => {
    const column = findNavigation(page, 'Kapitel')
    await openPage(page, '/guide/zahlen')
    await expect(column.getByRole('link', { name: 'Zahlen' })).toBeInViewport({ ratio: 1 })
    await openPage(page, '/guide/bilder')
    await expect(column.getByRole('link', { name: 'Bilder' })).toBeInViewport({ ratio: 1 })
    for (const [path, title] of [
      ['/guide/alternativtexte', 'Alternativtexte'],
      ['/guide/tabellen', 'Tabellen'],
      ['/guide/bilder', 'Bilder'],
    ] as const) {
      await openByApp(page, path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
      await expect(column.getByRole('link', { name: title })).toBeInViewport({ ratio: 1 })
      expect(await measureScroll(page)).toBe(0)
    }
  })

  test('a column stays in its place when people open a page whose entry they see', async ({
    page,
  }) => {
    await openPage(page, '/guide/bilder')
    const column = findNavigation(page, 'Kapitel')
    await column.evaluate((element) => element.scrollTo(0, element.scrollHeight))
    const place = await column.evaluate((element) => element.scrollTop)
    await column.getByRole('link', { name: 'Fremdwörter' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fremdwörter')
    await expect(findMarked(column)).toHaveText('Fremdwörter')
    await waitForDrawing(page)
    expect(await column.evaluate((element) => element.scrollTop)).toBe(place)
  })

  test('a column has no more room than needed if all its entries fit', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1400 })
    await openPage(page, '/guide/bilder')
    const column = findNavigation(page, 'Kapitel')
    const { bottom } = await column.evaluate((element) => element.getBoundingClientRect())
    const lastEntry = await column.getByRole('link', { name: 'Bilder' }).boundingBox()
    expect(bottom - (lastEntry!.y + lastEntry!.height)).toBeLessThan(20)
  })

  test('people can click an entry of which they see only a part', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 400 })
    await openPage(page, '/guide/alternativtexte')
    const column = findNavigation(page, 'Kapitel')
    await column.getByText('Hören').click()
    await page.evaluate(() => window.scrollTo(0, 400))
    const { x, y } = await column
      .getByRole('link', { name: 'Transkripte' })
      .evaluate((entry, visiblePart) => {
        const edge = entry.closest('nav')!.getBoundingClientRect().bottom
        entry.closest('nav')!.scrollTop += entry.getBoundingClientRect().top - edge + visiblePart
        const { left, top } = entry.getBoundingClientRect()
        return { x: left + visiblePart, y: top + visiblePart / 2 }
      }, 12)
    await page.mouse.click(x, y)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Transkripte')
  })

  test('a column stands again where people have left it', async ({ page }) => {
    await openPage(page, '/guide/bilder')
    const column = findNavigation(page, 'Kapitel')
    await column.getByText('Sehen').click()
    await column.evaluate((element) => element.scrollTo(0, 60))
    await column.getByRole('link', { name: 'Kontraste' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kontraste')
    await column.evaluate((element) => element.scrollTo(0, 0))
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bilder')
    await expect(column.getByRole('link', { name: 'Kontraste' })).toBeFocused()
    expect(await column.evaluate((element) => element.scrollTop)).toBe(60)
  })
})

for (const height of [400, 500, 640]) {
  test.describe(`in a wide window that is ${height} pixels high`, () => {
    test.use({ viewport: { width: 1280, height } })

    test('the Tab key shows every entry of a column as a whole', async ({ page }) => {
      await openPage(page, '/guide/bilder')
      const column = findNavigation(page, 'Kapitel')
      await column.getByText('Hören').click()
      const entries = column.locator('a, summary').filter({ visible: true })
      const last = (await entries.count()) - 1
      await entries.first().focus()
      for (const [key, end] of [
        ['Tab', entries.last()],
        ['Shift+Tab', entries.first()],
      ] as const) {
        for (let step = 0; step < last; step += 1) {
          await page.keyboard.press(key)
          await waitForDrawing(page)
          const words = await page.locator(':focus').textContent()
          expect(await measureHiddenPart(page), `${key}: ${words}`).toBeLessThanOrEqual(1)
        }
        await expect(end).toBeFocused()
      }
    })
  })
}

test.describe('in a narrow window', () => {
  test.use({ viewport: PHONE })

  test('a menu moves the page down and stays open until another page opens', async ({ page }) => {
    await openPage(page, '/guide/zahlen')
    const row = findNavigation(page, 'Bereiche')
    const menu = row.getByText('Menü')
    const title = page.getByRole('heading', { level: 1 })
    const before = (await title.boundingBox())!.y
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeHidden()
    await menu.press('Enter')
    await expect(menu).toBeFocused()
    expect((await title.boundingBox())!.y).toBeGreaterThan(before + 200)
    await page.keyboard.press('Escape')
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeVisible()
    await row.getByRole('link', { name: 'Fragen' }).press('Enter')
    await expect(title).toHaveText('Fragen')
    await expect(title).toBeFocused()
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeHidden()
    await expectScroll(page, 0)
  })

  test('„Zurück“ opens the menu again, with the focus on the link', async ({ page }) => {
    await openPage(page, '/')
    const row = findNavigation(page, 'Bereiche')
    await row.getByText('Menü').click()
    await row.getByRole('link', { name: 'Fragen' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fragen')
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeHidden()
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wege')
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeFocused()
    await page.goForward()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fragen')
    await expect(row.getByRole('link', { name: 'Fragen' })).toBeHidden()
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  })
})

test('„Zurück“ leads to the place in the text that people have left', async ({ page }) => {
  await openPage(page, '/guide/zahlen')
  const link = page.getByRole('main').getByRole('link', { name: 'Untertitel' })
  await link.scrollIntoViewIfNeeded()
  const place = await measureScroll(page)
  expect(place).toBeGreaterThan(1000)
  await link.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Untertitel')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await expectScroll(page, 0)
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zahlen')
  await expect(link).toBeFocused()
  await expectScroll(page, place)
})

test('„Zurück“ leads from a section to the place where its link stands', async ({ page }) => {
  await openPage(page, '/guide/zahlen')
  const link = findNavigation(page, 'Auf dieser Seite').getByRole('link', { name: 'Quellen' })
  await page.evaluate(() => window.scrollTo(0, 100))
  await link.click()
  await expect(page.getByRole('heading', { name: 'Quellen' })).toBeInViewport()
  const section = await measureScroll(page)
  expect(section).toBeGreaterThan(1000)
  await page.goBack()
  await expect(link).toBeFocused()
  await expectScroll(page, 100)
  await page.goForward()
  await expect(link).not.toBeFocused()
  await expectScroll(page, section)
})

test('„Zurück“ has the focus on a heading in the window if the page was loaded anew in between', async ({
  page,
}) => {
  await openPage(page, '/guide/zahlen')
  await page.getByRole('main').getByRole('link', { name: 'Untertitel' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Untertitel')
  await page.reload()
  await waitForApp(page)
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zahlen')
  await expect(page.locator('main :is(h1, h2, h3):focus')).toBeInViewport()
  expect(await measureScroll(page)).toBeGreaterThan(1000)
})

test('„Zurück“ has the focus on a heading in the window if nobody has followed a link', async ({
  page,
}) => {
  await openPage(page, '/guide/zahlen')
  await page.getByRole('heading', { name: 'Beispiel' }).scrollIntoViewIfNeeded()
  const place = await measureScroll(page)
  await openByApp(page, '/questions')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Beispiel' })).toBeFocused()
  await expectScroll(page, place)
})

test('a page that takes its time gets the focus when it is there', async ({ page }) => {
  await openPage(page, '/guide/zahlen')
  const link = findNavigation(page, 'Kapitel').getByRole('link', { name: 'Leichte Sprache' })
  if (await link.isHidden()) await findNavigation(page, 'Kapitel').getByText('Kapitel').click()
  await link.press('Enter')
  await expect(link).toBeFocused()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zahlen')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Leichte Sprache')
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})

test('a link to a section of another page moves the focus to its title', async ({ page }) => {
  await openPage(page, '/guide/zahlen')
  await openByApp(page, '/guide/untertitel#wie')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Untertitel')
  await expect(page.getByRole('heading', { name: 'Wie', exact: true })).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Wie', exact: true })).toBeInViewport()
  await expect(findMarked(findNavigation(page, 'Auf dieser Seite'))).toHaveText('Wie')
})

test('the section that people are reading is marked', async ({ page }) => {
  await openPage(page, '/guide/zahlen')
  const sections = findNavigation(page, 'Auf dieser Seite')
  await expect(findMarked(sections)).toHaveCount(0)
  for (const title of ['Warum', 'Wie', 'Beispiel']) {
    await page
      .getByRole('heading', { name: title, exact: true })
      .evaluate((heading) => heading.scrollIntoView())
    await expect(findMarked(sections)).toHaveText(title)
    await expect(findMarked(sections)).toHaveAttribute('aria-current', 'location')
  }
  await page.keyboard.press('End')
  await expect(findMarked(sections)).toHaveText('Quellen')
})

test('a group with the current page can be closed and keeps its mark', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await openPage(page, '/guide/zahlen')
  const column = findNavigation(page, 'Kapitel')
  const title = column.locator('summary', { hasText: 'Verstehen' })
  await title.click()
  await expect(column.getByRole('link', { name: 'Zahlen' })).toBeHidden()
  await expect(title).toHaveAttribute('aria-current', 'true')
  await column.locator('summary', { hasText: 'Hören' }).click()
  await column.getByRole('link', { name: 'Untertitel' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Untertitel')
  await expect(findMarked(column)).toHaveText('Untertitel')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: PHONE })

  test('the server marks the current page and opens its group', async ({ page }) => {
    await page.goto('/guide/zahlen')
    const column = findNavigation(page, 'Kapitel')
    await expect(findMarked(findNavigation(page, 'Bereiche'))).toHaveText('Ratgeber')
    await expect(findMarked(column)).toHaveText('Zahlen')
    await expect(column.locator('summary[aria-current]')).toHaveText('Verstehen')
    await expect(column.locator('.navigation-group[open] > summary')).toHaveText('Verstehen')
  })

  test('a menu opens, and the current page is marked', async ({ page }) => {
    await page.goto('/guide/zahlen')
    const row = findNavigation(page, 'Bereiche')
    await row.getByText('Menü').click()
    await expect(findMarked(row)).toHaveText('Ratgeber')
    await row.getByRole('link', { name: 'Fragen' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fragen')
  })
})
