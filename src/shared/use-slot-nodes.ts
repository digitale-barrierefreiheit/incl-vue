/**
 * Lets a component adapt itself to what an app puts into its slot, already on the server.
 *
 * @module
 */
import {
  computed,
  getCurrentInstance,
  onBeforeUpdate,
  shallowRef,
  type ComputedRef,
  type VNode,
} from 'vue'
import { listInnerNodes } from './slot-nodes.ts'

/**
 * Reads the nodes in a slot of the component that is being set up. It reads them as the app has written the slot: Vue
 * warns of a slot from a render function that is read before the component is rendered.
 *
 * @param slotName - Name of the slot.
 * @returns The elements, components and texts of the slot.
 */
export function useSlotNodes(slotName = 'default'): ComputedRef<VNode[]> {
  const instance = getCurrentInstance()!
  const writtenComponent = shallowRef(instance.vnode)
  onBeforeUpdate(() => {
    writtenComponent.value = instance.vnode
  })
  return computed(() => listInnerNodes(writtenComponent.value, slotName))
}
