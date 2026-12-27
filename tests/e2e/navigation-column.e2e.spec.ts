/**
 * Checks a column beside the text: where it starts, that nothing in it slips away from under the pointer,
 * and that people can reach all of it.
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
  listSeen,
} from './navigations.ts'
import { openByApp, openPage, test, waitForApp, waitForDrawing } from './pages.ts'
import {
  expectTop,
  measureMove,
  measureScroll,
  measureTop,
  scrollToEnd,
  scrollUntil,
} from './places.ts'

/**
 * Finds the column with the chapters of the guide.
 *
 * @param page - Page of the guide.
 * @returns The column.
 */
function findColumn(page: Page): Locator {
  return findNavigation(page, 'Kapitel')
}

/**
 * Measures how far a column is scrolled.
 *
 * @param column - Column beside the text.
 * @returns The number of pixels above what people see of it.
 */
function measureColumnScroll(column: Locator): Promise<number> {
  return column.evaluate((element) => Math.round(element.scrollTop))
}

/**
 * Scrolls a column.
 *
 * @param column - Column beside the text.
 * @param part - Part of the way to its end, from 0 to 1.
 */
async function scrollColumn(column: Locator, part: number): Promise<void> {
  await column.evaluate((element, share) => {
    element.scrollTop = share * (element.scrollHeight - element.clientHeight)
  }, part)
  await waitForDrawing(column.page())
}

/**
 * Clicks on the part of a title that people see, however little of it that is.
 *
 * @param title - Title of a group in a column.
 * @returns How far the title has moved, in pixels.
 */
async function clickVisiblePart(title: Locator): Promise<number> {
  const { x, y } = await title.evaluate((element) => {
    const column = element.closest('nav')!.getBoundingClientRect()
    const { left, top, bottom } = element.getBoundingClientRect()
    const seen = [Math.max(top, column.top, 0), Math.min(bottom, column.bottom, innerHeight)]
    return { x: left + 40, y: (seen[0]! + seen[1]!) / 2 }
  })
  return measureMove(title, () => title.page().mouse.click(x, y))
}

/**
 * Tells whether people see the whole of a title.
 *
 * @param title - Title of a group in a column.
 * @returns Whether neither the column nor the window cuts it.
 */
async function isWhole(title: Locator): Promise<boolean> {
  const words = await title.textContent()
  return (await listSeen(findColumn(title.page()))).includes(words!.trim())
}

/**
 * Clicks twice at one place of the window.
 *
 * @param page - Page of the guide.
 * @param x - Distance to the left edge of the window in pixels.
 * @param y - Distance to the top of the window in pixels.
 * @param pause - Time from the change of the page to the second click in milliseconds, or 0 to click at once.
 * @returns Whether the second click has come before the column answers clicks again. A busy computer may be
 *   too slow for that.
 */
async function clickTwice(page: Page, x: number, y: number, pause: number): Promise<boolean> {
  const times = await page.evaluateHandle(() => {
    const state = { change: Infinity, latestClick: 0 }
    const readTitle = (): unknown => document.querySelector('h1')?.textContent
    const oldTitle = readTitle()
    new MutationObserver(() => {
      if (readTitle() !== oldTitle) state.change = Math.min(state.change, performance.now())
    }).observe(document.body, { childList: true, characterData: true, subtree: true })
    const noteClick = (): void => void (state.latestClick = performance.now())
    window.addEventListener('click', noteClick, { capture: true })
    return state
  })
  await page.mouse.click(x, y)
  if (pause) {
    await page.waitForFunction(([{ change }, time]) => performance.now() - change >= time, [
      times,
      pause,
    ] as const)
  }
  await page.mouse.click(x, y)
  return times.evaluate(({ change, latestClick }) => latestClick - change < 450)
}

/**
 * What a double click on a link has done.
 */
interface DoubleClick {
  /** Distance of the pointer to the left edge of the window in pixels. */
  x: number
  /** Distance of the pointer to the top of the window in pixels. */
  y: number
  /** How far the link has moved, in pixels. */
  move: number
}

/**
 * Clicks a link of the column twice, and waits until the column answers clicks again. Starts anew if the computer
 * was too slow.
 *
 * @param page - Tab of the browser.
 * @param name - Words of the link.
 * @param scrollY - How far the page is scrolled before that, in pixels.
 * @param pause - Time from the change of the page to the second click in milliseconds, or 0 to click at once.
 * @returns What has happened.
 */
async function clickLinkTwice(
  page: Page,
  name: string,
  scrollY: number,
  pause: number,
): Promise<DoubleClick> {
  await openPage(page, '/guide/zahlen')
  await page.evaluate((top) => window.scrollTo(0, top), scrollY)
  await waitForDrawing(page)
  const link = findColumn(page).getByRole('link', { name })
  await expect(link).toBeInViewport({ ratio: 1 })
  const place = (await link.boundingBox())!
  const [x, y] = [place.x + 40, place.y + place.height / 2]
  const isInTime = await clickTwice(page, x, y, pause)
  if (!isInTime) return clickLinkTwice(page, name, scrollY, pause)
  await page.waitForTimeout(600)
  return { x, y, move: Math.abs((await link.boundingBox())!.y - place.y) }
}

test.describe('at the start of a page', () => {
  for (const [width, height] of [
    [1280, 640],
    [1366, 650],
    [1440, 900],
    [1920, 1080],
  ] as const) {
    test(`a column shows the whole chapter of the page if it has room, at ${width} × ${height} pixels`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height })
      await openPage(page, '/guide')
      const column = findColumn(page)
      for (const { title, topics } of CHAPTERS) {
        for (const topic of topics) {
          await openByApp(page, `/guide/${topic.slug}`)
          await expect(page.getByRole('heading', { level: 1 })).toHaveText(topic.title)
          await waitForDrawing(page)
          const hasRoom = await findGroupTitle(column, title).evaluate((element) => {
            const edge = 8
            const { top, bottom } = element.closest('nav')!.getBoundingClientRect()
            const room = Math.min(bottom, innerHeight) - top
            return element.parentElement!.getBoundingClientRect().height + 2 * edge <= room
          })
          const chapter = [title, ...topics.map((one) => one.title)]
          const seen = await listSeen(column)
          expect(seen, `${topic.title}: ${hasRoom}`).toEqual(
            expect.arrayContaining(hasRoom ? chapter : [topic.title]),
          )
        }
      }
    })
  }

  test('a column starts at its first entry if people see the whole chapter there', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 640 })
    await openPage(page, '/guide/zahlen')
    const column = findColumn(page)
    expect(await measureColumnScroll(column)).toBeGreaterThan(0)
    await openByApp(page, '/guide/farben')
    await expect(findMarked(column)).toHaveText('Farben')
    await expect.poll(() => measureColumnScroll(column)).toBe(0)
  })

  test('people can scroll a column to its last entry, also after they have opened more groups', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 640 })
    await openPage(page, '/guide')
    const column = findColumn(page)
    for (const { title, topics } of CHAPTERS) {
      await clickTitles(column, title)
      await scrollColumn(column, 1)
      if (title === CHAPTERS.at(-1)!.title) {
        expect(await listSeen(column)).toContain(topics.at(-1)!.title)
      } else {
        expect(await listSeen(column)).toContain(CHAPTERS.at(-1)!.title)
      }
      expect(await measureScroll(page)).toBe(0)
    }
  })

  test('a column starts anew when the fonts of the page arrive late, so that a title gets one line less', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 500 })
    await page.addInitScript(() => {
      const narrowColumn = new CSSStyleSheet()
      narrowColumn.replaceSync('.guide > .navigation { width: 148px }')
      document.adoptedStyleSheets = [narrowColumn]
    })
    const column = findColumn(page)
    await openPage(page, '/guide/zahlen')
    await page.evaluate(() => document.fonts.ready)
    await waitForDrawing(page)
    const place = await measureColumnScroll(column)
    let deliverFonts: () => void = () => undefined
    const areDelivered = new Promise<void>((resolve) => {
      deliverFonts = resolve
    })
    await page.route('**/*.woff2', async (route) => {
      await areDelivered
      await route.continue()
    })
    await page.goto('/guide/zahlen', { waitUntil: 'commit' })
    await waitForApp(page)
    await expect(findMarked(column)).toBeInViewport({ ratio: 1 })
    expect(await measureColumnScroll(column)).not.toBe(place)
    deliverFonts()
    await expect.poll(() => measureColumnScroll(column)).toBe(place)
    await expect(findMarked(column)).toBeInViewport({ ratio: 1 })
  })
})

test('people who turn a tablet see the current page and the entry with the focus', async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 1100 })
  await openPage(page, '/guide/gesten')
  const column = findColumn(page)
  await expect(column).not.toHaveAttribute('tabindex')
  await page.setViewportSize({ width: 1100, height: 600 })
  await expect(findMarked(column)).toBeInViewport({ ratio: 1 })
  await expect(column).toHaveAttribute('tabindex', '-1')
  await page.setViewportSize({ width: 800, height: 1100 })
  await expect(column).not.toHaveAttribute('tabindex')
  await column.getByText('Kapitel', { exact: true }).click()
  const link = column.getByRole('link', { name: 'Alle Themen' })
  await link.focus()
  await page.setViewportSize({ width: 1100, height: 600 })
  await expect(column).toHaveAttribute('tabindex', '-1')
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport({ ratio: 1 })
  await page.setViewportSize({ width: 800, height: 600 })
  await expect(column).not.toHaveAttribute('tabindex')
  await expect(link).toBeFocused()
  await expect(link).toBeInViewport({ ratio: 1 })
})

test('the Tab key does not stop at the column itself, as it would in Firefox', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 640 })
  await openPage(page, '/guide/zahlen')
  const column = findColumn(page)
  await column.getByRole('link').first().focus()
  await page.keyboard.press('Shift+Tab')
  await expect(column).not.toBeFocused()
  await page.keyboard.press('Tab')
  await expect(column.getByRole('link').first()).toBeFocused()
})

test.describe('the title of a group', () => {
  test.use({ viewport: { width: 1280, height: 640 } })

  for (const [place, distance] of [
    ['at the start of the page', Infinity],
    ['in the middle of the page', 1200],
    ['near the end of the page', 90],
    ['at the end of the page', 0],
  ] as const) {
    test(`stays in its place ${place}`, async ({ page }) => {
      await openPage(page, '/guide/zahlen')
      const column = findColumn(page)
      let count = 0
      for (const others of [[], ['Bedienen'], ['Sehen', 'Hören']]) {
        await clickTitles(column, ...others)
        for (const part of [0, 1]) {
          for (const { title: words } of CHAPTERS) {
            await scrollToEnd(page, Math.min(distance, 100_000))
            await scrollColumn(column, part)
            const title = findGroupTitle(column, words)
            if (!(await isWhole(title))) continue
            const groups = await listOpenGroups(column)
            for (const turn of [1, 2]) {
              const label = `${words}, turn ${turn}, column at ${part}, open: ${groups.join(' ')}`
              expect(await clickVisiblePart(title), label).toBeLessThan(1)
              const isOpen = (await listOpenGroups(column)).includes(words)
              expect(isOpen, label).toBe(groups.includes(words) === (turn === 2))
              count += 1
            }
          }
        }
      }
      expect(count).toBeGreaterThan(20)
    })
  }

  test('is in view as a whole after a click on the part that people see', async ({ page }) => {
    await openPage(page, '/guide/zahlen')
    const column = findColumn(page)
    await clickTitles(column, 'Sehen', 'Hören', 'Bedienen')
    for (const [words, edge] of [
      ['Hören', 'upper'],
      ['Bedienen', 'lower'],
    ] as const) {
      for (const isOpen of [true, false]) {
        const title = findGroupTitle(column, words)
        await title.evaluate(
          (element, [side, seen]) => {
            const box = element.closest('nav')!
            const { top, bottom } = box.getBoundingClientRect()
            const place = element.getBoundingClientRect()
            box.scrollTop +=
              side === 'upper'
                ? place.bottom - top - seen
                : place.top - Math.min(bottom, innerHeight) + seen
          },
          [edge, 14] as const,
        )
        await waitForDrawing(page)
        expect(await isWhole(title)).toBe(false)
        await clickVisiblePart(title)
        expect(await isWhole(title), `${edge} edge`).toBe(true)
        expect((await listOpenGroups(column)).includes(words)).toBe(!isOpen)
      }
    }
  })

  test('leaves the height to the column again as soon as people scroll the page', async ({
    page,
  }) => {
    await openPage(page, '/guide/zahlen')
    const column = findColumn(page)
    await clickTitles(column, 'Verstehen')
    await scrollToEnd(page)
    const height = (await column.boundingBox())!.height
    await clickVisiblePart(findGroupTitle(column, 'Verstehen'))
    await page.mouse.wheel(0, -300)
    await expect.poll(async () => (await column.boundingBox())!.height).toBe(640 - 32)
    await clickVisiblePart(findGroupTitle(column, 'Verstehen'))
    await scrollToEnd(page, 200)
    await expect.poll(async () => (await column.boundingBox())!.height).toBe(height)
  })
})

test.describe('a link in a column', () => {
  test.use({ viewport: { width: 1280, height: 640 } })

  for (const pause of [0, 100, 300]) {
    test(`counts once if people click twice while they read, ${pause} ms after the page has changed`, async ({
      page,
    }) => {
      const title = page.getByRole('heading', { level: 1 })
      const { x, y } = await clickLinkTwice(page, 'Fehlermeldungen', 900, pause)
      await expect(title).toHaveText('Fehlermeldungen')
      await page.mouse.click(x, y)
      await expect(title).not.toHaveText('Fehlermeldungen')
    })

    test(`counts once if people click twice at the top of a page, ${pause} ms after the page has changed`, async ({
      page,
    }) => {
      const { move } = await clickLinkTwice(page, 'Fremdwörter', 0, pause)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fremdwörter')
      expect(move).toBeLessThan(1)
    })
  }

  test('leaves the groups open that people have opened, and the column in its place', async ({
    page,
  }) => {
    await openPage(page, '/guide/zahlen')
    const column = findColumn(page)
    await clickTitles(column, 'Sehen')
    await scrollColumn(column, 0.5)
    const link = column.getByRole('link', { name: 'Untertitel' })
    await clickTitles(column, 'Hören')
    const place = await measureTop(link)
    const move = await measureMove(link, async () => {
      await link.click()
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Untertitel')
    })
    expect(move).toBeLessThan(1)
    expect(await measureTop(link)).toBe(place)
    expect(await listOpenGroups(column)).toEqual(['Sehen', 'Hören', 'Verstehen'])
  })
})

test.describe('a column with the sections of the page', () => {
  test.use({ viewport: { width: 1600, height: 900 } })

  test('leads a double click to one section only, although the column moves up', async ({
    page,
  }) => {
    for (const delay of [0, 100]) {
      await openPage(page, '/guide/zahlen')
      const column = findNavigation(page, 'Auf dieser Seite')
      const place = (await column.getByRole('link', { name: 'Warum' }).boundingBox())!
      const [x, y] = [place.x + 40, place.y + place.height / 2]
      await page.mouse.click(x, y, { clickCount: 2, delay })
      await page.waitForTimeout(600)
      await expect(page, `button down for ${delay} ms`).toHaveURL(/#warum$/)
      await page.mouse.click(x, y)
      await expect(page).toHaveURL(/#beispiel$/)
    }
  })

  test('shows the entry of the section that people read, also in a low window', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1600, height: 200 })
    await openPage(page, '/guide/zahlen')
    const column = findNavigation(page, 'Auf dieser Seite')
    await expect(column).toHaveAttribute('tabindex', '-1')
    for (const words of ['Quellen', 'Warum', 'Beispiel', 'Wie']) {
      const title = page.getByRole('heading', { name: words, exact: true })
      await scrollUntil(title, 20)
      await expect(findMarked(column)).toHaveText(words)
      await expect(findMarked(column)).toBeInViewport({ ratio: 1 })
      await expectTop(title, 20)
    }
  })
})

test('„Zurück“ shows the column with its groups as people have left it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 640 })
  await openPage(page, '/guide/zahlen')
  const column = findColumn(page)
  await clickTitles(column, 'Bedienen', 'Verstehen', 'Sehen')
  await scrollToEnd(page, 400)
  await scrollColumn(column, 1)
  await clickTitles(column, 'Bedienen')
  const [groups, place] = [await listOpenGroups(column), await measureColumnScroll(column)]
  const link = column.getByRole('link', { name: 'Vergrößerung' })
  const top = await measureTop(link)
  expect(groups).toEqual(['Sehen'])
  expect(place).toBeGreaterThan(0)
  await link.click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vergrößerung')
  await findGroupTitle(column, 'Hören').press('Enter')
  await column.getByRole('link', { name: 'Untertitel' }).press('Enter')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Untertitel')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vergrößerung')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zahlen')
  await expect(link).toBeFocused()
  expect(await listOpenGroups(column)).toEqual(groups)
  expect(await measureColumnScroll(column)).toBe(place)
  expect(await measureTop(link)).toBe(top)
})
