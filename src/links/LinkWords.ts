/**
 * Words of a link without the space around them: a space at their end would let the symbol behind
 * the last word move to the next line alone.
 *
 * @module
 */
import { createTextVNode, type FunctionalComponent, type VNode } from 'vue'
import { isText, listSlotNodes } from '../shared/slot-nodes.ts'

/**
 * Removes the space at the start of the first text and at the end of the last one.
 *
 * @param node - Node of the slot.
 * @param position - Place of the node in the slot.
 * @param nodes - All nodes of the slot.
 * @returns The node, or a trimmed copy of a text at either end.
 */
function trimOuterText(node: VNode, position: number, nodes: VNode[]): VNode {
  if (!isText(node)) return node
  const words = position === 0 ? node.children.trimStart() : node.children
  return createTextVNode(position === nodes.length - 1 ? words.trimEnd() : words)
}

/**
 * Shows the words of its slot without the space around them.
 *
 * @param _props - Takes none.
 * @param context - Context of the component.
 * @param context.slots - The words of the link, as its default slot.
 * @returns The nodes of the slot.
 */
export const LinkWords: FunctionalComponent = (_props, { slots }) =>
  listSlotNodes(slots.default?.()).map(trimOuterText)
