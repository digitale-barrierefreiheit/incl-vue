/**
 * Checks every page of the test app against the rules of the WCAG that a machine can check, in light
 * and in dark mode, and in a window as narrow as a page enlarged to 400 %. Also checks what screen readers
 * would call clickable.
 *
 * @module
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { openPage, PATHS, test } from './pages.ts'

/**
 * Rules for the levels A, AA and AAA in all versions of the WCAG.
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * Lists the problems that a machine finds on a page.
 *
 * @param page - Page of the test app.
 * @returns The broken rules with the elements that break them.
 */
async function findProblems(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  return violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id}: ${html}`))
}

/**
 * Elements on which people expect clicks.
 */
const CONTROLS = ['a', 'button', 'input', 'label', 'select', 'summary', 'textarea']

/**
 * Events that make an element clickable for a screen reader if it listens for them.
 */
const CLICKS = ['click', 'mousedown', 'mouseup']

/**
 * Lists the elements that listen for clicks on themselves, although they are neither links nor controls, such as a text
 * in which people write. The screen reader NVDA says „anklickbar“ before every text in them.
 *
 * @param page - Page of the test app whose scripts have arrived.
 * @returns The elements with the event for which they listen.
 */
async function findClickableTexts(page: Page): Promise<string[]> {
  const browser = await page.context().newCDPSession(page)
  const { result } = await browser.send('Runtime.evaluate', { expression: 'document.body' })
  const { listeners } = await browser.send('DOMDebugger.getEventListeners', {
    objectId: result.objectId!,
    depth: -1,
  })
  const clicks = listeners.filter(({ type }) => CLICKS.includes(type))
  const elements = await Promise.all(
    clicks.map(async ({ type, backendNodeId }) => {
      const { node } = await browser.send('DOM.describeNode', { backendNodeId })
      return { type, name: node.localName, attributes: node.attributes ?? [] }
    }),
  )
  return elements
    .filter(({ name }) => !CONTROLS.includes(name))
    .filter(({ attributes }) => !attributes.includes('contenteditable'))
    .map(({ type, name, attributes }) => `${type} on ${name} ${attributes.join(' ')}`)
}

/**
 * Something that shows only after people have done something.
 */
interface PageState {
  /** Path of its page. */
  path: string
  /** Does what people do before it shows. */
  show(page: Page): Promise<void>
}

/**
 * What shows only after people have done something.
 */
const STATES: Record<string, PageState> = {
  'a notice about an error': {
    path: '/application',
    show: async (page) => {
      await page.getByRole('button', { name: 'Antrag absenden' }).click()
      await expect(page.locator('.notice')).toContainText('Der Antrag wurde nicht gesendet.')
    },
  },
  'a notice in the place of a date': {
    path: '/events',
    show: async (page) => {
      await page.getByRole('button', { name: 'Stammtisch löschen' }).click()
      await expect(page.locator('.notice')).toBeVisible()
    },
  },
  'a dialog with an error': {
    path: '/drafts',
    show: async (page) => {
      await page.getByRole('button', { name: 'Link einfügen' }).press('Enter')
      await page.keyboard.press('Enter')
      await expect(page.locator('dialog .field-error')).toBeVisible()
    },
  },
  'a dialog with the name of its cross': {
    path: '/drafts',
    show: async (page) => {
      await page.getByRole('button', { name: 'Entwurf löschen' }).press('Enter')
      await page.locator('dialog[open] .dialog-close').focus()
      await expect(page.locator('.tooltip')).toBeVisible()
    },
  },
  'an open popover': {
    path: '/drafts',
    show: async (page) => {
      await page.getByRole('button', { name: 'Schrift einstellen' }).click()
      await expect(page.getByRole('switch')).toBeVisible()
    },
  },
  'the reason of a gray button': {
    path: '/editor',
    show: async (page) => {
      await page.getByRole('button', { name: 'Wiederholen' }).press('Enter')
      await expect(page.locator('.popover:popover-open')).toBeVisible()
    },
  },
  'a text with a heading, a list and a gray button that says why': {
    path: '/post',
    show: async (page) => {
      await page.getByRole('textbox', { name: 'Text des Beitrags' }).click()
      await page.keyboard.press('ControlOrMeta+Shift+Digit8')
      await page.keyboard.type('Spaten')
      await page.keyboard.press('Enter')
      await page.keyboard.press('Shift+Alt+Digit2')
      await page.keyboard.type('Unser Garten')
      await page.getByRole('checkbox', { name: 'Fett' }).first().press('Enter')
      await expect(page.locator('.popover:popover-open')).toBeVisible()
    },
  },
  'the keys and symbols of an editor': {
    path: '/post',
    show: async (page) => {
      await page.getByText('Symbole und Tastenkürzel').click()
      await expect(page.locator('.shortcut-list .icon').first()).toBeVisible()
    },
  },
  'the dialog for a link with its errors': {
    path: '/post',
    show: async (page) => {
      await page.getByRole('button', { name: 'Verlinken' }).first().press('Enter')
      await page.keyboard.press('Enter')
      await expect(page.locator('dialog .field-error')).toHaveCount(2)
    },
  },
  'an upload': {
    path: '/progress',
    show: async (page) => {
      await page.clock.install()
      await page.getByRole('button', { name: 'Hochladen' }).click()
      await expect(page.getByRole('progressbar')).toBeVisible()
    },
  },
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in ${colorScheme} mode`, () => {
    test.use({ colorScheme })

    for (const path of PATHS) {
      test(`${path} breaks no rule`, async ({ page }) => {
        await page.goto(path)
        expect(await findProblems(page)).toEqual([])
      })
    }

    for (const [state, { path, show }] of Object.entries(STATES)) {
      test(`${state} breaks no rule`, async ({ page }) => {
        await openPage(page, path)
        await show(page)
        expect(await findProblems(page)).toEqual([])
      })
    }
  })
}

for (const path of PATHS) {
  test(`${path} lets only links and controls listen for clicks`, async ({ page }) => {
    await openPage(page, path)
    expect(await findClickableTexts(page)).toEqual([])
  })
}

test.describe('in a window of 320 pixels', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  for (const path of PATHS) {
    test(`${path} needs no scrolling to the side`, async ({ page }) => {
      await page.goto(path)
      const { clientWidth, scrollWidth } = await page
        .locator('html')
        .evaluate(({ clientWidth, scrollWidth }) => ({ clientWidth, scrollWidth }))
      expect(scrollWidth).toBe(clientWidth)
    })
  }
})
