/**
 * Reads the sections of Tabs from their slot, before they stand on the page. So the server already sends the
 * names.
 *
 * @module
 */
import type { VNode } from 'vue'
import { readTextProp } from '../shared/node-props.ts'

/**
 * Section with its name.
 */
export interface NamedSection {
  /** Id of the section. */
  id: string
  /** Name of the section. */
  name: string
}

/**
 * Lists the sections in a slot.
 *
 * @param nodes - Nodes of the slot.
 * @returns The sections in their order.
 */
export function listSections(nodes: VNode[]): NamedSection[] {
  return nodes.flatMap((node) => {
    const [id, name] = [readTextProp(node, 'id'), readTextProp(node, 'label')]
    return id === undefined || name === undefined ? [] : [{ id, name }]
  })
}
