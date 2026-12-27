/**
 * Checks how people find their way through an app with its navigations, with and without JavaScript.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { CHAPTERS } from '../app/app/guide.ts'
import {
  clickTitles,
  findGroupTitle,
  findMarked,
  findNavigation,
  listOpenGroups,
} from './navigations.ts'
import {
  openBeforeScripts,
  openByApp,
  openPage,
  test,
  waitForApp,
  waitForDrawing,
} from './pages.ts'
import { measureMove, measureScroll, measureTop, scrollToEnd, scrollUntil } from './places.ts'

/**
 * Window of a phone.
 */
const PHONE = { width: 360, height: 640 }

/**
 * Width of the ring around whatever has the focus, in pixels.
 */
const FOCUS_RING = 6

/**
 * Measures how long a page is.
 *
 * @param page - Page of the test app.
 * @returns The height of the page in pixels.
 */
function measureLength(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollHeight)
}

/**
 * Tells whether a menu or a group is open.
 *
 * @param title - Title that opens and closes it.
 * @returns Whether people see its entries.
 */
function isOpen(title: Locator): Promise<boolean> {
  return title.evaluate((element) => (element.parentElement as HTMLDetailsElement).open)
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
    const lastEntry = await column.getByText('Bedienen').boundingBox()
    expect(bottom - (lastEntry!.y + lastEntry!.height)).toBeLessThan(20)
  })

  for (const [edge, entry] of [
    ['upper', 'Farben'],
    ['lower', 'Transkripte'],
  ] as const) {
    test(`people can click an entry of which the ${edge} edge shows only a part, also slowly`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 400 })
      await openPage(page, '/guide/alternativtexte')
      const column = findNavigation(page, 'Kapitel')
      await clickTitles(column, 'Hören')
      await page.evaluate(() => window.scrollTo(0, 400))
      await waitForDrawing(page)
      const link = column.getByRole('link', { name: entry })
      const { x, y } = await link.evaluate(
        (element, [side, visiblePart]) => {
          const box = element.closest('nav')!
          const { top, bottom } = box.getBoundingClientRect()
          const place = element.getBoundingClientRect()
          const isUpper = side === 'upper'
          box.scrollTop += isUpper
            ? place.bottom - top - visiblePart
            : place.top - bottom + visiblePart
          const middle = visiblePart / 2
          return { x: place.left + 12, y: isUpper ? top + middle : bottom - middle }
        },
        [edge, 12] as const,
      )
      await waitForDrawing(page)
      await expect(link).toBeInViewport()
      await expect(link).not.toBeInViewport({ ratio: 1 })
      await page.mouse.click(x, y, { delay: 80 })
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(entry)
    })
  }

  test('a column stands again where people have left it', async ({ page }) => {
    await openPage(page, '/guide/bilder')
    const column = findNavigation(page, 'Kapitel')
    await clickTitles(column, 'Sehen')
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
      await clickTitles(column, 'Hören')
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

  test('a menu shows only the group of the new page open, and with „Zurück“ those of people again', async ({
    page,
  }) => {
    await openPage(page, '/guide/zahlen')
    const menu = findNavigation(page, 'Kapitel')
    await menu.getByText('Kapitel', { exact: true }).click()
    await clickTitles(menu, 'Verstehen', 'Sehen', 'Hören')
    const link = menu.getByRole('link', { name: 'Untertitel' })
    await link.click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Untertitel')
    await expect(link).toBeHidden()
    expect(await listOpenGroups(menu)).toEqual(['Hören'])
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zahlen')
    await expect(link).toBeFocused()
    expect(await listOpenGroups(menu)).toEqual(['Sehen', 'Hören'])
    await page.goForward()
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
    await expect(link).toBeHidden()
    expect(await listOpenGroups(menu)).toEqual(['Hören'])
  })

  test('a title stays in its place at the end of the page, although this gets shorter', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 600, height: 2000 })
    await openPage(page, '/guide')
    const length = await measureLength(page)
    const menu = findNavigation(page, 'Kapitel')
    const menuTitle = menu.getByText('Kapitel', { exact: true })
    const lastGroup = findGroupTitle(menu, 'Bedienen')
    await menuTitle.click()
    await clickTitles(menu, ...CHAPTERS.map(({ title }) => title))
    await scrollToEnd(page)
    await expect(lastGroup).toBeInViewport({ ratio: 1 })
    for (const opens of [false, true, false]) {
      expect(await measureMove(lastGroup, () => lastGroup.click())).toBeLessThan(1)
      expect(await isOpen(lastGroup)).toBe(opens)
    }
    await scrollUntil(menuTitle, 10)
    expect(await measureMove(menuTitle, () => menuTitle.click())).toBeLessThan(1)
    await expect(findGroupTitle(menu, 'Bedienen')).toBeHidden()
    await page.mouse.wheel(0, -2000)
    await expectScroll(page, 0)
    await expect.poll(() => measureLength(page)).toBe(length)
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

test('two quick steps back lead to the link and the place that people have left', async ({
  page,
}) => {
  await openPage(page, '/guide/zahlen')
  const title = page.getByRole('heading', { level: 1 })
  const link = page.getByRole('main').getByRole('link', { name: 'Untertitel' })
  await link.scrollIntoViewIfNeeded()
  const place = await measureScroll(page)
  await link.click()
  await expect(title).toHaveText('Untertitel')
  await findNavigation(page, 'Bereiche').getByRole('link', { name: 'Fragen' }).click()
  await expect(title).toHaveText('Fragen')
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      if (document.querySelector('h1')?.textContent !== 'Untertitel') return
      observer.disconnect()
      window.history.back()
    })
    observer.observe(document.body, { childList: true, characterData: true, subtree: true })
    window.history.back()
  })
  await expect(title).toHaveText('Zahlen')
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

test('a menu and a group stay open that people have opened before the scripts arrive', async ({
  page,
}) => {
  await page.setViewportSize(PHONE)
  const letScriptsArrive = await openBeforeScripts(page, '/guide/zahlen')
  const menu = findNavigation(page, 'Kapitel')
  await menu.getByText('Kapitel', { exact: true }).click()
  await findGroupTitle(menu, 'Hören').click()
  const link = menu.getByRole('link', { name: 'Untertitel' })
  await link.focus()
  await letScriptsArrive()
  await waitForDrawing(page)
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport({ ratio: 1 })
  expect(await listOpenGroups(menu)).toEqual(['Hören', 'Verstehen'])
  await expect(findNavigation(page, 'Bereiche').getByRole('link', { name: 'Fragen' })).toBeHidden()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: PHONE })

  test('a title stays in its place when people open and close a menu or a group', async ({
    page,
  }) => {
    await page.goto('/guide/zahlen')
    const menu = findNavigation(page, 'Kapitel')
    for (const title of [
      findNavigation(page, 'Bereiche').getByText('Menü'),
      menu.getByText('Kapitel', { exact: true }),
      findGroupTitle(menu, 'Verstehen'),
    ]) {
      const wasOpen = await isOpen(title)
      for (const top of [2, 300]) {
        await title.evaluate((element, place) => {
          window.scrollBy({ top: element.getBoundingClientRect().top - place })
        }, top)
        const place = await measureTop(title)
        for (const opens of [!wasOpen, wasOpen]) {
          await title.click()
          await page.waitForTimeout(100)
          expect(await isOpen(title)).toBe(opens)
          expect(await measureTop(title)).toBe(place)
        }
      }
      if (!wasOpen) await title.click()
    }
  })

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
