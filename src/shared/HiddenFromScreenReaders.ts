/**
 * Symbols that repeat what the words beside them say.
 *
 * @module
 */
import { cloneVNode, type FunctionalComponent } from 'vue'
import { listSlotNodes } from './slot-nodes.ts'

/**
 * Hides the nodes of its slot from screen readers, without an element of its own around them.
 *
 * @param _props - Takes none.
 * @param context - Context of the component.
 * @param context.slots - The symbols, as its default slot.
 * @returns The nodes of the slot, each with `aria-hidden`.
 */
export const HiddenFromScreenReaders: FunctionalComponent = (_props, { slots }) =>
  listSlotNodes(slots.default?.()).map((node) => cloneVNode(node, { 'aria-hidden': 'true' }))
