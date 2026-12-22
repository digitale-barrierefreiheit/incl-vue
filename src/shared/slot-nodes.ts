/**
 * Reads the content that an app puts into the slot of a component.
 *
 * @module
 */
import {
  cloneVNode,
  Comment,
  Fragment,
  isVNode,
  Text,
  type VNode,
  type VNodeArrayChildren,
} from 'vue'

/**
 * Lists the nodes of a slot as they follow one another on the page: the content of loops and
 * conditions takes the place of the wrappers that Vue puts around it, and placeholders are left out.
 *
 * @param nodes - Nodes as the slot returns them.
 * @param path - Path of the wrapper around the nodes, which keeps their keys apart from others.
 * @returns The elements, components and texts of the slot, each with a key of its own.
 */
export function listSlotNodes(nodes: VNodeArrayChildren = [], path = ''): VNode[] {
  return nodes.flatMap((node, position) => {
    if (Array.isArray(node)) return listSlotNodes(node, `${path}${position}/`)
    if (!isVNode(node) || node.type === Comment) return []
    const key = `${path}${node.key === null ? `#${position}` : String(node.key)}`
    return node.type === Fragment
      ? listSlotNodes(node.children as VNodeArrayChildren, `${key}/`)
      : [cloneVNode(node, { key })]
  })
}

/**
 * Tells whether a node of a slot is plain text.
 *
 * @param node - Node of a slot.
 * @returns Whether the node is text and neither an element nor a component.
 */
export function isText(node: VNode): node is VNode & {
  /** Words of the text. */
  children: string
} {
  return node.type === Text
}

/**
 * Tells whether a node of a slot is a component.
 *
 * @param node - Node of a slot.
 * @returns Whether the node is a component and neither an element nor text.
 */
export function isComponent(node: VNode): boolean {
  return typeof node.type === 'object' || typeof node.type === 'function'
}
