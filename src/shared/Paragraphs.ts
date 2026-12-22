/**
 * Text that an app writes into a slot, with or without a paragraph of its own.
 *
 * @module
 */
import { h, type FunctionalComponent, type VNode } from 'vue'
import { isText, listSlotNodes } from './slot-nodes.ts'

/**
 * Tells whether a node holds words that stand in no element.
 *
 * @param node - Node of the slot.
 * @returns Whether the node is text and more than the space between two elements.
 */
function isLooseText(node: VNode): boolean {
  return isText(node) && node.children.trim() !== ''
}

/**
 * Shows the content of its slot as paragraphs: loose words, with the links and emphasis among them,
 * become one paragraph, while whole paragraphs and lists stay as they are.
 *
 * @param _props - Takes none.
 * @param context - Context of the component.
 * @param context.slots - The text, as its default slot.
 * @returns The paragraphs.
 */
export const Paragraphs: FunctionalComponent = (_props, { slots }) => {
  const nodes = listSlotNodes(slots.default?.())
  return nodes.some(isLooseText) ? h('p', nodes) : nodes
}
