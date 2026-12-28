/**
 * Holds the toolbar where it is in the window. People who press „Rückgängig“ often press it again, although the text
 * scrolls to another place meanwhile.
 *
 * @module
 */

/**
 * Signs that people go on somewhere else.
 */
const LEAVING = ['wheel', 'touchmove', 'keydown', 'focusin']

/**
 * Lets the toolbar of an editor be held until people go on somewhere else.
 *
 * @param bar - The toolbar.
 * @param text - Text below it.
 * @param end - Signal that comes when the editor leaves the page.
 * @returns A function that holds it. It tells whether that has worked: if not even one line of the text has room below
 *   the toolbar, the page stays as it is.
 */
export function createBarHold(
  bar: HTMLElement,
  text: HTMLElement,
  end: AbortSignal,
): () => boolean {
  /**
   * Lets the toolbar go to where the CSS wants it.
   */
  function letGo(): void {
    bar.style.insetBlockStart = ''
  }

  /**
   * Gives the toolbar another distance from the edge of what scrolls.
   *
   * @param inset - The distance in pixels.
   * @returns Its distance from the edge of the window then.
   */
  function move(inset: number): number {
    bar.style.insetBlockStart = `${inset}px`
    return bar.getBoundingClientRect().top
  }

  /**
   * Holds the toolbar. Where only a part of the page scrolls, its distance counts from the edge of that part and not of
   * the window.
   *
   * @returns Whether it is held.
   */
  function hold(): boolean {
    const { top, height } = bar.getBoundingClientRect()
    const line = parseFloat(getComputedStyle(text).lineHeight)
    const place = Math.max(top, 0)
    if (place + height + 2 * line > innerHeight) return false
    move(2 * place - move(place))
    return true
  }

  for (const type of LEAVING) {
    const options = { passive: true, signal: end }
    document.addEventListener(
      type,
      ({ target }) => !bar.contains(target as Node) && letGo(),
      options,
    )
  }
  window.addEventListener('resize', letGo, { signal: end })
  return hold
}
