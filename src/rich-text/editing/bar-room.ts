/**
 * Room that the toolbar takes at the upper edge of the window while it stays there. The CSS decides by its height
 * whether it may stay, and the browser keeps it free, so that nobody writes behind it.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { listSurroundings } from '../../shared/surroundings.ts'

/**
 * Distance in pixels between the toolbar and the line below it.
 */
export const GAP = 8

/**
 * Height in pixels that no window has. With it, the toolbar never stays at the edge.
 */
const TOO_HIGH = 9999

/**
 * Tells whether an element scrolls by itself, or could do so.
 *
 * @param element - Element of the page.
 * @returns Whether it does.
 */
function scrolls(element: Element): boolean {
  return !/visible|clip/.test(getComputedStyle(element).overflowY)
}

/**
 * Tells whether only a part of the page around an element scrolls. What the browser keeps free for the toolbar only
 * counts where the whole page does. The page scrolls in the place of its body, unless it has a rule of its own.
 *
 * @param element - Element of the page.
 * @returns Whether it stands in such a part.
 */
function isInScrollingPart(element: Element): boolean {
  const { body, documentElement } = document
  const part = listSurroundings(element).find(scrolls)
  if (!part || part === documentElement) return false
  return part !== body || scrolls(documentElement)
}

/**
 * Measures how much of the window a toolbar needs at its upper edge.
 *
 * @param bar - The toolbar.
 * @returns The height in pixels, with a gap below it; 0 if it scrolls away with the text.
 */
export function measureBarRoom(bar: HTMLElement): number {
  const top = parseFloat(getComputedStyle(bar).insetBlockStart)
  return top >= 0 ? top + bar.offsetHeight + GAP : 0
}

/**
 * Lets the browser keep a room free at the upper edge of the window when it scrolls to something.
 *
 * @param height - Its height in pixels; 0 for none.
 */
function keepFree(height: number): void {
  document.documentElement.style.scrollPaddingBlockStart = height > 0 ? `${height}px` : ''
}

/**
 * Tells the CSS how high the toolbar of an editor is, and lets the browser keep it free while people write.
 *
 * @param editor - The editor.
 * @param bar - Its toolbar.
 * @param end - Signal that comes when the editor leaves the page.
 */
export function keepBarRoom(editor: Editor, bar: HTMLElement, end: AbortSignal): void {
  const viewport = window.visualViewport!

  /**
   * Measures the toolbar anew. People who have zoomed in with two fingers see less of the window, so it needs more of
   * that.
   */
  function measure(): void {
    const height = isInScrollingPart(bar) ? TOO_HIGH : bar.offsetHeight * viewport.scale
    bar.parentElement!.style.setProperty('--dbf-editor-bar', `${height}px`)
    if (editor.isFocused) keepFree(measureBarRoom(bar))
  }

  const observer = new ResizeObserver(measure)
  observer.observe(bar)
  viewport.addEventListener('resize', measure, { signal: end })
  editor.on('focus', () => keepFree(measureBarRoom(bar)))
  editor.on('blur', () => keepFree(0))
  end.addEventListener('abort', () => {
    observer.disconnect()
    if (editor.isFocused) keepFree(0)
  })
}
