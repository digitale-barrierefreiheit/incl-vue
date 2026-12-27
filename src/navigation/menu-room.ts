/**
 * Room of a menu. In a wide row the CSS shows all entries and hides the title of the menu, although its
 * `<details>` is closed. Without `open` in the HTML, Safari tells screen readers that the menu is closed,
 * and programs that check a page take the entries for hidden.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type ShallowRef } from 'vue'

/**
 * Menu that people open and close, unlike one in a wide row or beside the text, whose entries are always
 * there.
 */
export const FOLDING_MENU = '.navigation-menu:not([data-has-room])'

/**
 * Says in the HTML that a menu is open while its row has room for all entries. Where the row becomes
 * narrow, the menu closes again, but not while it holds the focus, which would get lost.
 *
 * @param title - Title of the menu.
 * @returns What watches the row, or `undefined` in a browser that always shows the title.
 */
function followRoom(title: HTMLElement): ResizeObserver | undefined {
  if (!('checkVisibility' in title)) return undefined
  const menu = title.parentElement as HTMLDetailsElement
  let hasRoom = false

  /**
   * Opens or closes the menu if the room has changed.
   */
  function adaptMenu(): void {
    if (title.checkVisibility() !== hasRoom) return
    hasRoom = !hasRoom
    const focused = document.activeElement
    const holdsFocus = menu.contains(focused)
    menu.open = hasRoom || holdsFocus
    menu.toggleAttribute('data-has-room', hasRoom)
    if (holdsFocus) focused!.scrollIntoView({ block: 'nearest' })
  }

  adaptMenu()
  const observer = new ResizeObserver(adaptMenu)
  observer.observe(title)
  return observer
}

/**
 * Lets the menu that is being set up say in the HTML that it is open while its row has room for all
 * entries.
 *
 * @param title - Title of the menu.
 */
export function useMenuRoom(title: Readonly<ShallowRef<HTMLElement | null>>): void {
  let observer: ResizeObserver | undefined
  onMounted(() => {
    observer = followRoom(title.value!)
  })
  onBeforeUnmount(() => observer?.disconnect())
}
