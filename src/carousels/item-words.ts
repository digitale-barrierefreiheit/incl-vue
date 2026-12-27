/**
 * Words that stand for an item of a carousel.
 *
 * @module
 */

/**
 * Reads what screen readers say about an item that has come into view.
 *
 * @param item - Item on the page.
 * @returns The title of a card, or the alternative text and the caption of a picture.
 */
export function readItemWords(item: Element): string {
  const title = item.querySelector('.card-title')
  if (title) return title.textContent.trim()
  const alternativeText = item.querySelector('img')?.alt
  const caption = item.querySelector('figcaption')?.textContent.trim()
  return [alternativeText, caption].filter(Boolean).join('. ')
}
