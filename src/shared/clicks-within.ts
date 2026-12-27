/**
 * Clicks in a part of a page that is neither a link nor a control, such as a navigation. If it listened for them itself,
 * the screen reader NVDA would say „anklickbar“ before every text in it, so the document listens instead.
 *
 * @module
 */
import { onBeforeUnmount, onMounted } from 'vue'

/**
 * Lets the component that is being set up hear of every click in one of its elements, after the links and controls in it.
 *
 * @param findElement - Finds the element on the page.
 * @param hear - Hears of the click, also of one that takes the component off the page, such as one on a link to another
 *   page.
 */
export function useClicksWithin(
  findElement: () => HTMLElement,
  hear: (click: MouseEvent) => void,
): void {
  const end = new AbortController()

  onMounted(() => {
    const element = findElement()
    document.addEventListener(
      'click',
      (click) => {
        if (element.contains(click.target as Node)) hear(click)
      },
      { signal: end.signal },
    )
  })
  onBeforeUnmount(() => {
    setTimeout(() => end.abort())
  })
}
