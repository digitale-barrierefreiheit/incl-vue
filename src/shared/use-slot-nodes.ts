/**
 * Lets a component adapt itself to what an app puts into its slot, already on the server.
 *
 * @module
 */
import { computed, onBeforeUpdate, shallowRef, type ComputedRef, type VNode } from 'vue'
import { listSlotNodes } from './slot-nodes.ts'

/**
 * Slot whose content a component reads.
 */
type ReadableSlot = (() => unknown) | undefined

/**
 * Reads the nodes in the slot of the component that is being set up, once for every rendering.
 *
 * @param getSlot - Returns the slot as the app has passed it last.
 * @returns The elements, components and texts of the slot.
 */
export function useSlotNodes(getSlot: () => ReadableSlot): ComputedRef<VNode[]> {
  const latest = shallowRef({ slot: getSlot() })
  onBeforeUpdate(() => {
    latest.value = { slot: getSlot() }
  })
  return computed(() => listSlotNodes(latest.value.slot?.() as VNode[] | undefined))
}
