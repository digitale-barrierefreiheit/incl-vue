/**
 * Checks the carousel in a real browser: that nothing moves when the scripts arrive, where buttons, keys, hands and links
 * lead, what stays in view when the window gets another width, and what works without JavaScript.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test, waitForDrawing } from './pages.ts'

/**
 * Width of a window in which three cards have room beside each other.
 */
const WIDE = 1280

/**
 * Width of a window in which two cards have room.
 */
const MEDIUM = 900

/**
 * Width of a window in which one card has room.
 */
const NARROW = 390

/**
 * Name of the carousel with wide pictures.
 */
const JOURNEY = 'Eine Reise in fünf Bildern'

/**
 * Name of the carousel with cards that lead to pages of the guide.
 */
const TOPICS = 'Themen im Ratgeber'

/**
 * What people see and hear of a carousel.
 */
interface View {
  /** Numbers of the items that show as a whole. */
  items: number[]
  /** Numbers of the dots that are filled. */
  dots: number[]
  /** Number of the items in view, as the carousel says it. */
  number: string
}

/**
 * Finds a carousel.
 *
 * @param page - Page of the test app.
 * @param name - Name of the carousel.
 * @returns The group with its list and its buttons.
 */
function findCarousel(page: Page, name: string): Locator {
  return page.getByRole('group', { name, exact: true })
}

/**
 * Finds the button that leads to the next item.
 *
 * @param carousel - A carousel.
 * @returns The button.
 */
function findNextButton(carousel: Locator): Locator {
  return carousel.getByRole('button', { name: /^Nächste/ })
}

/**
 * Reads what people see and hear of a carousel.
 *
 * @param carousel - A carousel with dots.
 * @returns What shows at this moment.
 */
function readView(carousel: Locator): Promise<View> {
  return carousel.evaluate((element) => {
    const list = element.querySelector('.carousel-list')!
    const area = list.getBoundingClientRect()
    const isWhole = (item: Element): boolean => {
      const { left, right } = item.getBoundingClientRect()
      return left > area.left - 1 && right < area.right + 1
    }
    const number = (matches: (part: Element) => boolean, parts: HTMLCollection): number[] =>
      [...parts].flatMap((part, position) => (matches(part) ? [position + 1] : []))
    return {
      items: number(isWhole, list.children),
      dots: number(
        (dot) => dot.hasAttribute('data-in-view'),
        element.querySelector('.carousel-dots')!.children,
      ),
      number: element.querySelector('.carousel-count')!.textContent.trim(),
    }
  })
}

/**
 * Waits until a carousel has come to rest, and expects that these items show, with their dots and their number.
 *
 * @param carousel - A carousel with dots.
 * @param number - What the carousel says about its place.
 * @param items - Numbers of the items that show as a whole.
 */
async function expectView(carousel: Locator, number: string, ...items: number[]): Promise<void> {
  const list = carousel.getByRole('list')
  const readPlace = (): Promise<number> => list.evaluate(({ scrollLeft }) => scrollLeft)
  await expect(async () => {
    const place = await readPlace()
    await list.page().waitForTimeout(300)
    expect(await readPlace()).toBe(place)
  }).toPass()
  expect(await readView(carousel)).toEqual({ items, dots: items, number })
}

/**
 * Changes the width of the window.
 *
 * @param page - Page of the test app.
 * @param width - The other width.
 */
async function changeWidth(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: page.viewportSize()!.height })
  await waitForDrawing(page)
}

for (const width of [WIDE, NARROW])
  test(`in a window of ${width} pixels nothing moves when the scripts arrive, also below upright pictures`, async ({
    page,
  }) => {
    await changeWidth(page, width)
    const letScriptsArrive = await openBeforeScripts(page, '/carousel')
    const texts = page.locator('main > :is(h2, p)')
    const measurePlaces = (): Promise<number[]> =>
      texts.evaluateAll((all) => all.map((text) => text.getBoundingClientRect().top))
    const button = findNextButton(findCarousel(page, JOURNEY))
    await expect(button).toBeHidden()
    await waitForDrawing(page)
    const places = await measurePlaces()
    await letScriptsArrive()
    await expect(button).toBeVisible()
    await waitForDrawing(page)
    const ways = (await measurePlaces()).map((place, text) => Math.abs(place - places[text]!))
    expect(Math.max(...ways)).toBeLessThan(1)
  })

test('the list keeps the place to which people have moved it before the scripts arrive', async ({
  page,
}) => {
  const letScriptsArrive = await openBeforeScripts(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  const list = carousel.getByRole('list')
  await list.evaluate((element) => {
    element.scrollTo({ left: 2 * element.clientWidth, behavior: 'instant' })
  })
  await letScriptsArrive()
  await expectView(carousel, 'Bild 3 von 5', 3)
})

test('a button leads one picture on and stays in its place, and screen readers hear what has come', async ({
  page,
}) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  const button = findNextButton(carousel)
  await expectView(carousel, 'Bild 1 von 5', 1)
  const place = await button.boundingBox()
  for (const picture of [2, 3, 4, 5]) {
    await button.press('Enter')
    await expectView(carousel, `Bild ${picture} von 5`, picture)
  }
  await expect(carousel.getByRole('status')).toHaveText(
    'Bild 5 von 5: Ein großer Baum. Tag 5: Pause im Schatten',
  )
  expect(await button.boundingBox()).toEqual(place)
  await expect(button).toBeFocused()
  await expect(button).toHaveAccessibleDescription('Bild 5 von 5')
})

test('three quick clicks lead three pictures on', async ({ page }) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  await findNextButton(carousel).click({ clickCount: 3, delay: 20 })
  await expectView(carousel, 'Bild 4 von 5', 4)
})

test('a key that somebody holds leads one picture on', async ({ page }) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  const list = carousel.getByRole('list')
  for (const [place, key, picture] of [
    [findNextButton(carousel), 'Enter', 2],
    [list, 'ArrowRight', 3],
    [list, 'ArrowLeft', 2],
  ] as const) {
    await place.focus()
    for (let time = 0; time < 5; time++) await page.keyboard.down(key)
    await page.keyboard.up(key)
    await expectView(carousel, `Bild ${picture} von 5`, picture)
  }
})

test('End leads to the last picture at once, without showing those on the way', async ({
  page,
}) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  const list = carousel.getByRole('list')
  const places = await list.evaluateHandle((element) => {
    const found: number[] = []
    element.addEventListener('scroll', () => found.push(Math.round(element.scrollLeft)))
    return found
  })
  await list.press('End')
  await expectView(carousel, 'Bild 5 von 5', 5)
  expect(new Set(await places.jsonValue()).size).toBe(1)
  await list.press('Home')
  await expectView(carousel, 'Bild 1 von 5', 1)
})

test('number and dots follow whoever moves the list by hand, and nobody hears anything', async ({
  page,
}) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  const { width } = (await carousel.boundingBox())!
  await carousel.getByRole('list').hover()
  await page.mouse.wheel(0.8 * width, 0)
  await expectView(carousel, 'Bild 2 von 5', 2)
  await expect(carousel.getByRole('status')).toHaveText('')
  await findNextButton(carousel).click()
  await expectView(carousel, 'Bild 3 von 5', 3)
})

test('the same picture shows when the window gets another width', async ({ page }) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  for (const picture of [2, 3]) {
    await findNextButton(carousel).click()
    await expectView(carousel, `Bild ${picture} von 5`, picture)
  }
  for (const width of [NARROW, MEDIUM, WIDE]) {
    await changeWidth(page, width)
    await expectView(carousel, 'Bild 3 von 5', 3)
  }
})

test('a card with the focus stays in view when fewer cards have room', async ({ page }) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, TOPICS)
  await expectView(carousel, '1 bis 3 von 5', 1, 2, 3)
  await carousel.getByRole('link').nth(2).focus()
  await changeWidth(page, MEDIUM)
  await expectView(carousel, '2 bis 3 von 5', 2, 3)
  await changeWidth(page, NARROW)
  await expectView(carousel, 'Thema 3 von 5', 3)
})

test('the Tab key brings a link into view that stands in a caption', async ({ page }) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  await carousel.getByRole('list').focus()
  await page.keyboard.press('Tab')
  await expect(carousel.getByRole('link')).toBeFocused()
  await expectView(carousel, 'Bild 4 von 5', 4)
})

for (const width of [WIDE, NARROW])
  test(`„Zurück“ shows the card that people have followed, in a window of ${width} pixels`, async ({
    page,
  }) => {
    await openPage(page, '/carousel')
    await changeWidth(page, width)
    const carousel = findCarousel(page, TOPICS)
    const link = carousel.getByRole('link').nth(4)
    await link.click()
    await expect(page).toHaveURL('/guide/links')
    await page.goBack()
    await expect(link).toBeFocused()
    if (width === WIDE) await expectView(carousel, '3 bis 5 von 5', 3, 4, 5)
    else await expectView(carousel, 'Thema 5 von 5', 5)
    await expect(link).toBeInViewport({ ratio: 1 })
  })

test('three cards that all have room need neither buttons nor a stop of the Tab key', async ({
  page,
}) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, 'Drei Gründe mitzumachen')
  const list = carousel.getByRole('list')
  await expect(findNextButton(carousel)).toBeHidden()
  await expect(list).toHaveAttribute('tabindex', '-1')
  await changeWidth(page, MEDIUM)
  await expect(findNextButton(carousel)).toBeVisible()
  await expect(list).toHaveAttribute('tabindex', '0')
  await expectView(carousel, '1 bis 2 von 3', 1, 2)
})

test('a finger does not move the list while somebody has enlarged the page', async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true })
  const page = await context.newPage()
  const device = await context.newCDPSession(page)
  await openPage(page, '/carousel')
  const list = findCarousel(page, JOURNEY).getByRole('list')
  await expect(list).toHaveCSS('overflow-x', 'auto')
  await device.send('Emulation.setPageScaleFactor', { pageScaleFactor: 3 })
  await expect(list).toHaveCSS('overflow-x', 'hidden')
  await device.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 })
  await expect(list).toHaveCSS('overflow-x', 'auto')
  await context.close()
})

test.describe('with less motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } })

  test('the next picture is there at once', async ({ page }) => {
    await openPage(page, '/carousel')
    const carousel = findCarousel(page, JOURNEY)
    const placeAtOnce = await carousel.evaluate((element) => {
      element.querySelector<HTMLElement>('button:last-of-type')!.click()
      return element.querySelector('.carousel-list')!.scrollLeft
    })
    expect(placeAtOnce).toBeGreaterThan(0)
    await expectView(carousel, 'Bild 2 von 5', 2)
  })
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the list moves by keys, and nothing shows that would not work', async ({ page }) => {
    await page.goto('/carousel')
    const carousel = findCarousel(page, JOURNEY)
    await expect(findNextButton(carousel)).toBeHidden()
    await expect(carousel.locator('.carousel-count')).toBeHidden()
    const list = carousel.getByRole('list')
    await list.focus()
    await page.keyboard.press('ArrowRight')
    await expect.poll(async () => (await readView(carousel)).items).toEqual([2])
  })
})

test('the arrows show their names under a pointer and with the focus, also a gray one', async ({
  page,
}) => {
  await openPage(page, '/carousel')
  const carousel = findCarousel(page, JOURNEY)
  const name = page.locator('.tooltip')
  await findNextButton(carousel).hover()
  await expect(name).toHaveText('Nächstes Bild')
  await page.mouse.move(0, 0)
  await expect(name).toBeHidden()
  await carousel.getByRole('link').focus()
  await page.keyboard.press('Tab')
  await expect(carousel.getByRole('button', { name: 'Voriges Bild' })).toBeFocused()
  await expect(name).toHaveText('Voriges Bild')
  await page.keyboard.press('Tab')
  await expect(name).toHaveText('Nächstes Bild')
})
