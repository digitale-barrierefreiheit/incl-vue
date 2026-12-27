/**
 * Region of another component, such as a dialog, in which a notice appears. The notice then needs none of its own.
 *
 * @module
 */
import { inject, provide, type InjectionKey } from 'vue'

/**
 * Key under which a region tells its notices that it is there.
 */
const REGION: InjectionKey<boolean> = Symbol('region around a notice')

/**
 * Lets the component that is being set up be a region around the notices in its slot.
 */
export function provideNoticeRegion(): void {
  provide(REGION, true)
}

/**
 * Tells whether the notice that is being set up stands in the region of another component.
 *
 * @returns Whether screen readers read it out from there.
 */
export function isInNoticeRegion(): boolean {
  return inject(REGION, false)
}
