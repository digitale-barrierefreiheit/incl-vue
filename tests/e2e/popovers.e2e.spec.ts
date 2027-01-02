/**
 * Checks popovers as the browser opens and closes them: with every key, with the pointer, and before the scripts have
 * arrived.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openBeforeScripts, openPage, test } from './pages.ts'
import { countChanges, holdKey, waitForNextClick } from './presses.ts'

/**
 * Finds the button that opens the settings of the letters.
 *
 * @param page - Page with the draft.
 * @returns The button.
 */
function findButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Schrift einstellen' })
}

/**
 * Finds the popover with the settings of the letters.
 *
 * @param page - Page with the draft.
 * @returns The popover.
 */
function findPopover(page: Page): Locator {
  return page.locator('.popover', { hasText: 'Große Buchstaben' })
}

test('leaves the focus on its button and is the next stop of the Tab key', async ({ page }) => {
  await openPage(page, '/drafts')
  await findButton(page).press('Enter')
  await expect(page.getByRole('group', { name: 'Schrift einstellen' })).toBeVisible()
  await expect(findButton(page)).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(findPopover(page).getByRole('switch')).toBeFocused()
})

test('lies below its button and follows it when the page scrolls', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 700 })
  await openPage(page, '/drafts')
  await page.locator('main').evaluate((main) => (main.style.paddingBottom = '900px'))
  await findButton(page).press('Enter')

  /**
   * Measures the gap between the button and its popover.
   *
   * @returns The height of the gap in pixels.
   */
  const measureGap = async (): Promise<number> => {
    const button = (await findButton(page).boundingBox())!
    return Math.round((await findPopover(page).boundingBox())!.y - button.y - button.height)
  }

  const gap = await measureGap()
  expect(gap).toBeGreaterThan(0)
  await page.evaluate(() => window.scrollBy({ top: 120, behavior: 'instant' }))
  await expect.poll(measureGap).toBe(gap)
})

for (const { way, close } of [
  {
    way: 'the Escape key',
    close: (page: Page): Promise<void> => page.keyboard.press('Escape'),
  },
  {
    way: 'a click beside it',
    close: (page: Page): Promise<void> => page.getByRole('heading', { level: 1 }).click(),
  },
  {
    way: 'the focus on something else',
    close: (page: Page): Promise<void> => page.getByRole('link', { name: 'einem Jahr' }).focus(),
  },
]) {
  test(`closes with ${way}`, async ({ page }) => {
    await openPage(page, '/drafts')
    await findButton(page).click()
    await waitForNextClick(page)
    await close(page)
    await expect(findPopover(page)).toBeHidden()
  })
}

test('opens and closes only once with a double click and with a held Enter key', async ({
  page,
}) => {
  await openPage(page, '/drafts')
  await findButton(page).dblclick()
  await expect(findPopover(page)).toBeVisible()
  await waitForNextClick(page)
  await findButton(page).dblclick()
  await expect(findPopover(page)).toBeHidden()
  await holdKey(page, 'Enter')
  await expect(findPopover(page)).toBeVisible()
})

test('stays open while people click in it, although the focus goes to the main element around it', async ({
  page,
}) => {
  await openPage(page, '/drafts')
  await findButton(page).click()
  await waitForNextClick(page)
  await findPopover(page).getByText('Große Buchstaben').click()
  await expect(findPopover(page).getByRole('switch')).toBeChecked()
  await expect(findPopover(page)).toBeVisible()

  await waitForNextClick(page)
  await page.getByRole('button', { name: 'Was ist ein Entwurf?' }).click()
  await waitForNextClick(page)
  const explanation = page.getByText('Ein Entwurf ist ein Text, den noch niemand')
  await explanation.click()
  await expect(page.locator('main')).toBeFocused()
  await expect(explanation).toBeVisible()
})

test('closes when another one opens', async ({ page }) => {
  await openPage(page, '/drafts')
  await findButton(page).click()
  await waitForNextClick(page)
  await page.getByRole('button', { name: 'Was ist ein Entwurf?' }).click()
  await expect(page.locator('.popover', { hasText: 'noch niemand' })).toBeVisible()
  await expect(findPopover(page)).toBeHidden()
})

test('stays open if people have opened it before the scripts have arrived', async ({ page }) => {
  const deliverScripts = await openBeforeScripts(page, '/drafts')
  await findButton(page).press('Enter')
  await expect(findPopover(page)).toBeVisible()
  const readChanges = await countChanges(findPopover(page), 'hidden')
  await deliverScripts()
  await expect(findPopover(page)).toBeVisible()
  expect(await readChanges()).toBe(0)
  await waitForNextClick(page)
  await page.getByRole('heading', { level: 1 }).click()
  await expect(findPopover(page)).toBeHidden()
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('opens and closes with its button', async ({ page }) => {
    await page.goto('/drafts')
    await findButton(page).click()
    await expect(findPopover(page)).toBeVisible()
    await findButton(page).click()
    await expect(findPopover(page)).toBeHidden()
  })
})
