/**
 * Parts of a component that show behind their names, such as the sections of Tabs and the toolbars of a ribbon. They are
 * read from its slot before they stand on the page, so that the server already sends the names.
 *
 * @module
 */
import type { VNode } from 'vue'
import { readTextProp } from './node-props.ts'

/**
 * Part with its name.
 */
export interface NamedPart {
  /** Id of the part. */
  id: string
  /** Name of the part. */
  name: string
}

/**
 * Lists the parts in a slot, which have an id and a label.
 *
 * @param nodes - Nodes of the slot.
 * @returns The parts in their order.
 */
export function listNamedParts(nodes: VNode[]): NamedPart[] {
  return nodes.flatMap((node) => {
    const [id, name] = [readTextProp(node, 'id'), readTextProp(node, 'label')]
    return id === undefined || name === undefined ? [] : [{ id, name }]
  })
}

/**
 * Derives the id of a name from that of its part, so that each of them can refer to the other.
 *
 * @param partId - Id of the part.
 * @returns Id of the link or tab with the name.
 */
export function deriveNameId(partId: string): string {
  return `${partId}-tab`
}
