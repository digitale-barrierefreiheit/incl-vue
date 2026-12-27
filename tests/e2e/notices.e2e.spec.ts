/**
 * Checks that people notice what came of their action, wherever they are on the page, and that nothing
 * interrupts them when they have gone on.
 *
 * @module
 */
import { expect, type Locator, type Page } from '@playwright/test'
import { openPage, test, waitForDrawing } from './pages.ts'
import { clickInPlace } from './places.ts'
import { holdKey, waitForNextClick } from './presses.ts'

/**
 * Window of a phone. A notice below the button of the form appears outside of it.
 */
const PHONE = { width: 360, height: 528 }

/**
 * Finds the button that sends the form.
 *
 * @param page - Page with the form.
 * @returns The button.
 */
function findSendButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Antrag absenden' })
}

/**
 * Finds the button in the notice that sends the form again.
 *
 * @param page - Page with the form.
 * @returns The button.
 */
function findRetryButton(page: Page): Locator {
  return page.getByRole('button', { name: 'Noch einmal senden' })
}

/**
 * Finds a field of the form.
 *
 * @param page - Page with the form.
 * @param name - Label of the field.
 * @returns The field.
 */
function findField(page: Page, name: string): Locator {
  return page.getByRole('textbox', { name })
}

/**
 * Waits until the page has stopped scrolling.
 *
 * @param page - Page with the form.
 * @returns How far it is scrolled, in pixels.
 */
async function measureRest(page: Page): Promise<number> {
  return page.evaluate(async () => {
    let before = NaN
    while (before !== window.scrollY) {
      before = window.scrollY
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
    return before
  })
}

/**
 * Opens the form with its button at the lower edge of the window, and holds back the answer of the
 * server.
 *
 * @param page - Tab of the browser.
 * @returns A function that lets the answer arrive.
 */
async function openForm(page: Page): Promise<() => void> {
  let deliverAnswer: () => void = () => undefined
  const isDelivered = new Promise<void>((resolve) => {
    deliverAnswer = resolve
  })
  await page.route('**/api/applications*', async (route) => {
    await isDelivered
    await route.continue()
  })
  await openPage(page, '/application')
  await findSendButton(page).evaluate((button) => button.scrollIntoView({ block: 'end' }))
  return deliverAnswer
}

/**
 * Lets the first attempt fail.
 *
 * @param page - Tab of the browser.
 */
async function failOnce(page: Page): Promise<void> {
  const deliverAnswer = await openForm(page)
  deliverAnswer()
  await findSendButton(page).click()
  await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
}

test.describe('after an action', () => {
  test.use({ viewport: PHONE })

  test('the notice comes into view together with the button', async ({ page }) => {
    const deliverAnswer = await openForm(page)
    await findSendButton(page).click()
    deliverAnswer()
    await expect(page.locator('.notice')).toContainText('Der Antrag wurde nicht gesendet.')
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
    await expect(findSendButton(page)).toBeInViewport({ ratio: 0.99 })
  })

  test('the notice comes into view although the button gets no focus, as in Safari', async ({
    page,
  }) => {
    const deliverAnswer = await openForm(page)
    await page.evaluate(() => addEventListener('mousedown', (event) => event.preventDefault()))
    await findSendButton(page).click()
    await expect(findSendButton(page)).not.toBeFocused()
    deliverAnswer()
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
    await expect(findSendButton(page)).toBeInViewport({ ratio: 0.99 })
  })

  test('the notice comes into view together with the field in which people press the Enter key', async ({
    page,
  }) => {
    const deliverAnswer = await openForm(page)
    const email = findField(page, 'E-Mail-Adresse')
    await email.focus()
    await measureRest(page)
    await email.press('Enter')
    deliverAnswer()
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
    await expect(email).toBeInViewport({ ratio: 0.99 })
    await expect(email).toBeFocused()
  })

  test('the notice comes first if the window is too low for both', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 300 })
    const deliverAnswer = await openForm(page)
    const name = findField(page, 'Vor- und Nachname')
    await name.focus()
    await measureRest(page)
    await name.press('Enter')
    deliverAnswer()
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
  })
})

test.describe('after people have gone on', () => {
  test.use({ viewport: PHONE })

  /**
   * What people do before the answer arrives.
   */
  const DEEDS: Record<string, (page: Page) => Promise<unknown>> = {
    'written on': async (page) => {
      await findField(page, 'E-Mail-Adresse').press('Enter')
      await page.keyboard.type('a')
    },
    'scrolled with the wheel': async (page) => {
      await findSendButton(page).click()
      await page.mouse.wheel(0, -120)
    },
    'scrolled with a key': async (page) => {
      await findSendButton(page).click()
      await page.keyboard.press('PageUp')
    },
    'moved the focus with the Tab key': async (page) => {
      await findSendButton(page).click()
      await page.keyboard.press('Tab')
    },
    'clicked into a field': async (page) => {
      await findSendButton(page).click()
      await findField(page, 'E-Mail-Adresse').click()
    },
  }

  for (const [deed, act] of Object.entries(DEEDS)) {
    test(`the page stays where it is: they have ${deed}`, async ({ page }) => {
      const deliverAnswer = await openForm(page)
      await act(page)
      const place = await measureRest(page)
      deliverAnswer()
      await expect(page.locator('.notice')).toContainText('Der Antrag wurde nicht gesendet.')
      await waitForDrawing(page)
      expect(await measureRest(page)).toBe(place)
    })
  }
})

test.describe('at the next attempt', () => {
  test.use({ viewport: PHONE })

  test('the notice goes with the button of the form and comes back with the number of the attempt', async ({
    page,
  }) => {
    await failOnce(page)
    await findSendButton(page).click()
    await expect(page.locator('.notice')).toContainText(
      'Der Antrag wurde wieder nicht gesendet (Versuch 2).',
    )
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
    await expect(findSendButton(page)).toBeInViewport({ ratio: 0.99 })
  })

  test('the focus goes back to the button of the form as soon as the one in the notice has worked', async ({
    page,
  }) => {
    await failOnce(page)
    await findRetryButton(page).click()
    await expect(page.locator('.notice-title')).toContainText('(Versuch 2)')
    await expect(findRetryButton(page)).toBeFocused()
    await findRetryButton(page).click()
    await expect(page.locator('.notice')).toContainText('Wir haben deinen Antrag.')
    await expect(findSendButton(page)).toBeFocused()
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
    await expect(findSendButton(page)).toBeInViewport({ ratio: 0.99 })
  })

  test('the focus goes back to the field in which people have pressed the Enter key', async ({
    page,
  }) => {
    const deliverAnswer = await openForm(page)
    deliverAnswer()
    const email = findField(page, 'E-Mail-Adresse')
    await email.press('Enter')
    await expect(findRetryButton(page)).toBeVisible()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await expect(findRetryButton(page)).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('.notice-title')).toContainText('(Versuch 2)')
    await page.keyboard.press('Enter')
    await expect(page.locator('.notice')).toContainText('Wir haben deinen Antrag.')
    await expect(email).toBeFocused()
    await expect(page.locator('.notice')).toBeInViewport({ ratio: 0.99 })
    await expect(email).toBeInViewport({ ratio: 0.99 })
  })
})

for (const viewport of [
  { width: 320, height: 180 },
  { width: 640, height: 180 },
  { width: 360, height: 640 },
]) {
  test.describe(`in a window of ${viewport.width} × ${viewport.height} pixels`, () => {
    test.use({ viewport })

    test('people see the new title of a notice whose own button they have pressed', async ({
      page,
    }) => {
      const deliverAnswer = await openForm(page)
      deliverAnswer()
      await findSendButton(page).click()
      await expect(page.locator('.notice-title')).toBeInViewport({ ratio: 0.99 })
      await findRetryButton(page).click()
      await expect(page.locator('.notice-title')).toContainText('(Versuch 2)')
      await expect(page.locator('.notice-title')).toBeInViewport({ ratio: 0.99 })
      await expect(page.locator('.notice-label')).toBeInViewport({ ratio: 0.99 })
    })
  })
}

test.describe('when a notice appears by itself', () => {
  test.use({ viewport: PHONE })

  test('the page stays where it is, although people wait for the result of an action', async ({
    context,
    page,
  }) => {
    await openForm(page)
    await findSendButton(page).click()
    const place = await measureRest(page)
    await context.setOffline(true)
    await expect(page.locator('.notice')).toContainText('Du bist offline.')
    await waitForDrawing(page)
    expect(await measureRest(page)).toBe(place)
    await expect(findSendButton(page)).toBeFocused()
  })

  test('the focus goes back to the field in which people have written', async ({
    context,
    page,
  }) => {
    await openPage(page, '/application')
    const email = findField(page, 'E-Mail-Adresse')
    await email.pressSequentially('anna')
    await context.setOffline(true)
    await expect(page.locator('.notice')).toContainText('Du bist offline.')
    await context.setOffline(false)
    await page.getByRole('button', { name: 'Neu verbinden' }).click()
    await expect(page.locator('.notice')).toBeHidden()
    await expect(email).toBeFocused()
    await expect(email).toBeInViewport({ ratio: 0.99 })
  })
})

test.describe('in the place of a date that people have deleted', () => {
  test('the notice has the focus, and nothing else is deleted with a double click', async ({
    page,
  }) => {
    await openPage(page, '/events')
    await page.getByRole('button', { name: 'Stammtisch löschen' }).dblclick()
    const title = page.getByRole('heading', { name: 'Der Termin „Stammtisch“ ist gelöscht.' })
    await expect(title).toBeFocused()
    await expect(title).toBeInViewport({ ratio: 0.99 })
    await expect(page.locator('.notice')).toHaveCount(1)
    await expect(page.getByRole('link', { name: 'Schulung' })).toBeVisible()
  })

  test('people take the date back, and a held Enter key does not open it', async ({ page }) => {
    await openPage(page, '/events')
    await page.getByRole('button', { name: 'Stammtisch löschen' }).press('Enter')
    await page.getByRole('button', { name: 'Rückgängig machen' }).focus()
    await holdKey(page, 'Enter')
    await expect(page.getByRole('link', { name: 'Stammtisch' })).toBeFocused()
    await expect(page.locator('.notice')).toHaveCount(0)
    expect(new URL(page.url()).search).toBe('')
  })

  test('a click counts again after a moment', async ({ page }) => {
    await openPage(page, '/events')
    await page.getByRole('button', { name: 'Stammtisch löschen' }).click()
    const undo = page.getByRole('button', { name: 'Rückgängig machen' })
    await clickInPlace(undo)
    await expect(undo).toBeVisible()
    await waitForNextClick(page)
    await clickInPlace(undo)
    await expect(page.getByRole('link', { name: 'Stammtisch' })).toBeFocused()
  })
})
