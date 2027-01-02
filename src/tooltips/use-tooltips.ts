/**
 * Tooltips: the names of controls that show only a symbol, for everyone who does not know the symbol.
 *
 * @module
 */
import { createPageService } from '../shared/page-service.ts'
import { beginTooltips } from './page-tooltips.ts'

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
export const useTooltips = createPageService(() =>
  canShowNames() ? beginTooltips() : () => undefined,
)
