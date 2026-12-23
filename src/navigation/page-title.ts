/**
 * Title of the page that an app shows.
 *
 * @module
 */

/**
 * Finds the title of the page.
 *
 * @returns The heading of the first level in the content, else the first one of the page.
 */
export function findPageTitle(): HTMLElement | null {
  return document.querySelector<HTMLElement>('main h1') ?? document.querySelector('h1')
}

/**
 * Waits for the title of another page, which comes at once or only after the page has got its data. As
 * long as the same title stands there with the same words, it is still the same page.
 *
 * @param onNewTitle - Called as soon as another title stands there, and again if yet another one takes its
 *   place, as after a title that says only that the page is loading.
 * @returns What watches the page until it is disconnected.
 */
export function watchPageTitle(onNewTitle: (title: HTMLElement) => void): MutationObserver {
  let title = findPageTitle()
  let oldWords = title?.textContent

  /**
   * Looks whether another title stands there.
   */
  function look(): void {
    const latest = findPageTitle()
    const hasOtherWords = oldWords !== undefined && latest?.textContent !== oldWords
    if (!latest || (latest === title && !hasOtherWords)) return
    title = latest
    oldWords = undefined
    onNewTitle(latest)
  }

  const observer = new MutationObserver(look)
  observer.observe(document.body, { childList: true, characterData: true, subtree: true })
  return observer
}
