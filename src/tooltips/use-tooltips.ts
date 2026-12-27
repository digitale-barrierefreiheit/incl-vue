/**
 * Tooltips: the names of controls that show only a symbol, for everyone who does not know the symbol.
 *
 * @module
 */
import { onBeforeMount, onUnmounted } from 'vue'
import { beginTooltips } from './page-tooltips.ts'

/**
 * Components on the page that show names. Without one, nothing watches the page.
 */
const components = new Set<symbol>()

/**
 * Ends the tooltips of the page, as long as there are any.
 */
let endTooltips: (() => void) | undefined

/**
 * Tells whether the browser knows popovers, in which the names show. Older ones show none.
 *
 * @returns Whether it can show names.
 */
function canShowNames(): boolean {
  return 'showPopover' in HTMLElement.prototype
}

/**
 * Shows the name of every control that shows only a symbol, as long as the component that is being set up is on the
 * page. Components of the library do so by themselves; an app needs it for a link of its own with only a symbol.
 */
export function useTooltips(): void {
  const component = Symbol('component')

  onBeforeMount(() => {
    components.add(component)
    if (canShowNames()) endTooltips ??= beginTooltips()
  })

  onUnmounted(() => {
    components.delete(component)
    if (components.size > 0) return
    endTooltips?.()
    endTooltips = undefined
  })
}
