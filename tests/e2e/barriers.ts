/**
 * Finds barriers on a page that a machine can find: broken rules of the WCAG, texts that screen readers would call
 * clickable, and content that does not fit into the window.
 *
 * @module
 */
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'

/**
 * Rules for the levels A, AA and AAA in all versions of the WCAG.
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * Elements on which people expect clicks.
 */
const CONTROLS = ['a', 'button', 'input', 'label', 'select', 'summary', 'textarea']

/**
 * Events that make an element clickable for a screen reader if it listens for them.
 */
const CLICKS = ['click', 'mousedown', 'mouseup']

/**
 * Lists the problems that a machine finds on a page.
 *
 * @param page - Page in the browser.
 * @returns The broken rules with the elements that break them.
 */
export async function findProblems(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  return violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id}: ${html}`))
}

/**
 * Lists the elements that listen for clicks on themselves, although they are neither links nor controls, such as a text
 * in which people write. The screen reader NVDA says „anklickbar“ before every text in them.
 *
 * @param page - Page whose scripts have arrived.
 * @returns The elements with the event for which they listen.
 */
export async function findClickableTexts(page: Page): Promise<string[]> {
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
 * Measures how far people would have to scroll to the side to see the whole page.
 *
 * @param page - Page in the browser.
 * @returns The distance in pixels.
 */
export async function measureOverflow(page: Page): Promise<number> {
  return page.locator('html').evaluate(({ clientWidth, scrollWidth }) => scrollWidth - clientWidth)
}
