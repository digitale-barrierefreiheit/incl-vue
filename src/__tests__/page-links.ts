/**
 * Pages whose links know where they lead, and what tests read of them.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { onTestFinished } from 'vitest'
import { canonicalize, mountExample } from './examples.ts'

/**
 * Opens a page of an app without a router.
 *
 * @param address - Address of the page.
 * @param template - Template of the page.
 * @param state - Values and functions that the template uses.
 * @returns The mounted page.
 */
export async function openPage(
  address: string,
  template: string,
  state?: Record<string, unknown>,
): Promise<VueWrapper> {
  window.history.replaceState(null, '', address)
  onTestFinished(() => window.history.replaceState(null, '', '/'))
  const page = mountExample(template, state)
  await flushPromises()
  return page
}

/**
 * Lists the marked entries and titles of a page.
 *
 * @param page - Element around them.
 * @returns The words of each with its `aria-current`, in the order of the page.
 */
export function listMarks(page: Element): string[] {
  return [...page.querySelectorAll('[aria-current]')].map(
    (entry) => `${entry.textContent}: ${entry.getAttribute('aria-current')}`,
  )
}

/**
 * Reads the HTML of a page in canonical form, without what every link says about the text behind it.
 *
 * @param page - Mounted page.
 * @returns The HTML.
 */
export function readHtml(page: VueWrapper): string {
  return canonicalize(page.html({ raw: true })).replaceAll(' data-followed-by="space"', '')
}

/**
 * Writes HTML without everything in which the manual may differ from a page that is open: which choice is chosen, how radio
 * buttons belong together, whether scripts run, what a link says about the text behind it, and how a button or a call to
 * action holds its words.
 *
 * @param html - HTML of the page or of the manual.
 * @returns The HTML in canonical form.
 */
export function simplify(html: string): string {
  return canonicalize(
    html
      .replaceAll(
        /\s(?:checked|data-has-script|data-followed-by|type="submit"|name)(?:="[^"]*")?/g,
        '',
      )
      .replaceAll(/((?:<button|call-to-action")[^>]*>)\s*<span>([^<]*)<\/span>\s*/g, '$1$2'),
  )
}
