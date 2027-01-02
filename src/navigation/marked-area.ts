/**
 * Links that are marked only on the very page to which they lead, and not in the area below it. In a footer nobody needs
 * to read once more in which area they are, and the overview of an app is none: the address of every page begins with its own.
 *
 * @module
 */
import { inject, provide, type InjectionKey } from 'vue'

/**
 * Tells whether a link may be marked as the area in which a page lies.
 */
type AreaCheck = (to: string) => boolean

/**
 * Key of the check for all links in a part of the page.
 */
const AREA_CHECK: InjectionKey<AreaCheck> = Symbol('check for links to areas')

/**
 * Decides for the links in the component that is being set up which of them lead to an area.
 *
 * @param isArea - Tells it for the address of a link.
 */
export function limitAreas(isArea: AreaCheck): void {
  provide(AREA_CHECK, isArea)
}

/**
 * Finds out which links lead to an area in the part of the page in which a link is being set up.
 *
 * @returns Tells it for the address of a link. Every link does unless somebody has decided otherwise.
 */
export function useAreaCheck(): AreaCheck {
  return inject(AREA_CHECK, () => () => true, true)
}
