/**
 * Place in a text at which people read or write. They find it again after they have used the buttons above the text. The
 * rules are those of the script that the manual shows for websites without Vue.
 *
 * @module
 */
import { listSurroundings } from '../shared/surroundings.ts'

/**
 * Time in milliseconds after which a page has come to rest that scrolls smoothly, and a text editor has put the caret
 * back in its place.
 */
const SETTLING_TIME = 50

/**
 * How far something is scrolled.
 */
interface ScrolledBox {
  /** Element that scrolls, such as the page. */
  box: Element
  /** Distance from its start in pixels. */
  left: number
  /** Distance from its top in pixels. */
  top: number
}

/**
 * Place that people have left.
 */
interface LeftPlace {
  /** Element that had the focus, or shall get it. */
  element: HTMLElement
  /** Paragraph in the middle of the window, if the text was there. */
  paragraph: Element | undefined
  /** Where that paragraph stood. */
  paragraphPlace: string | undefined
  /** How far everything around the buttons was scrolled. */
  scrolled: ScrolledBox[]
  /** Part of the text to which a button had led before. */
  current: Element | null
}

/**
 * Remembers a place in a text.
 */
export interface TextPlace {
  /** Notes where people are now, before they leave the text. The element has the focus, or shall get it. */
  note: (element: HTMLElement) => void
  /** Leads back to that place, or to the beginning of the text if nobody has been there. */
  goBack: () => void
}

/**
 * Tells where an element stands in the part of the page that people see.
 *
 * @param element - Element of the page.
 * @returns Its place in whole pixels, to compare it with another one.
 */
function readPlace(element: Element): string {
  const { left, top } = element.getBoundingClientRect()
  const { offsetLeft, offsetTop } = window.visualViewport!
  return [left - offsetLeft, top - offsetTop].map(Math.round).join()
}

/**
 * Finds the paragraph that stands in the middle of the part of the page that people see.
 *
 * @param text - The text.
 * @returns The paragraph, or `undefined` if something else stands there or the text has no paragraphs.
 */
function findParagraph(text: Element): Element | undefined {
  const { offsetLeft, offsetTop, width, height } = window.visualViewport!
  const middle = document.elementFromPoint(offsetLeft + width / 2, offsetTop + height / 2)
  return middle && middle !== text && text.contains(middle) ? middle : undefined
}

/**
 * Reads how far everything around the buttons is scrolled.
 *
 * @param bar - Bar with the buttons.
 * @returns What scrolls or could do so.
 */
function readScrolled(bar: Element): ScrolledBox[] {
  return listSurroundings(bar).map((box) => ({ box, left: box.scrollLeft, top: box.scrollTop }))
}

/**
 * Scrolls everything to where it was.
 *
 * @param scrolled - What scrolls, and how far.
 */
function scrollBack(scrolled: ScrolledBox[]): void {
  for (const { box, left, top } of scrolled) box.scrollTo({ left, top, behavior: 'instant' })
}

/**
 * Finds the paragraph in which people write.
 *
 * @param text - The text, which has the focus.
 * @returns The element around the caret, or `undefined` if nobody writes in paragraphs there.
 */
function findCaret(text: HTMLElement): Element | null | undefined {
  const node = getSelection()?.focusNode
  if (!node || !text.isContentEditable || node === text || !text.contains(node)) return undefined
  return node instanceof Element ? node : node.parentElement
}

/**
 * Remembers where people are in a text.
 *
 * @param bar - Bar with the buttons above the text.
 * @param findText - Finds the text. It may appear later than the bar.
 * @returns What notes the place and leads back there.
 */
export function rememberTextPlace(bar: Element, findText: () => HTMLElement | null): TextPlace {
  /**
   * Place that people have left last.
   */
  let left: LeftPlace | undefined

  /**
   * Notes where people are now.
   *
   * @param element - Element that has the focus, or shall get it.
   */
  function note(element: HTMLElement): void {
    const text = findText()!
    const paragraph = findParagraph(text)
    left = {
      element,
      paragraph,
      paragraphPlace: paragraph && readPlace(paragraph),
      scrolled: readScrolled(bar),
      current: text.querySelector('[aria-current]'),
    }
  }

  /**
   * Brings the place in the text into view. That is what has the focus there, or the paragraph with the caret, or the one
   * that people have read.
   *
   * @param text - The text.
   */
  function reveal(text: HTMLElement): void {
    const focused = document.activeElement
    const paragraph = findCaret(text) ?? (left ? left.paragraph : text)
    const place = focused === text ? paragraph : focused
    place?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
  }

  /**
   * Leads back into the text. If a button has led to another part of it meanwhile, which then is the current one, that
   * part gets the focus.
   */
  function goBack(): void {
    const text = findText()
    if (!text) return
    const current = text.querySelector<HTMLElement>('[aria-current]')
    const place = current && current !== left?.current ? undefined : left
    const element = place?.element ?? current ?? text
    const scrolled = place?.scrolled ?? readScrolled(bar)

    /**
     * Puts everything in its place for good.
     */
    function settle(): void {
      if (!text!.contains(document.activeElement)) return
      scrollBack(scrolled)
      const { paragraph, paragraphPlace } = place ?? {}
      if (!paragraph || readPlace(paragraph) !== paragraphPlace) reveal(text!)
    }

    element.focus({ preventScroll: true })
    if (document.activeElement !== element) text.focus({ preventScroll: true })
    scrollBack(scrolled)
    setTimeout(settle, SETTLING_TIME)
  }

  return { note, goBack }
}
