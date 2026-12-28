/**
 * Pages of other programs, as the browser reads them from HTML that nobody has checked.
 *
 * @module
 */

/**
 * Elements that stand below each other on a page. Everything else stands within a line.
 */
export const BLOCKS = [
  '[role="heading"], address, article, aside, blockquote, caption, center, dd, details, dialog, div, dl, dt',
  'fieldset, figcaption, figure, footer, form, h1, h2, h3, h4, h5, h6, header, hgroup, hr, legend, li, main',
  'menu, nav, ol, p, pre, section, summary, table, tbody, td, tfoot, th, thead, tr, ul',
].join()

/**
 * Reads a page from HTML. It is none that people see: no picture of it loads, and no script of it runs.
 *
 * @param html - HTML from another program.
 * @returns The page.
 */
export function readPage(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html')
}

/**
 * Lists parts of a page. The list stays as it is while the page changes.
 *
 * @param page - Page of another program.
 * @param parts - Selector of the parts.
 * @returns The parts in the order of the page.
 */
export function listParts(page: Document, parts: string): HTMLElement[] {
  return [...page.body.querySelectorAll<HTMLElement>(parts)]
}
