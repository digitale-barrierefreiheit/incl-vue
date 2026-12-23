/**
 * Reads from the slot of a navigation where its links lead, before they stand on the page. So the server
 * already sends the marked entry and the open group.
 *
 * @module
 */
import { type Component, type Slots, type VNode, type VNodeArrayChildren } from 'vue'
import { readTextProp } from '../shared/node-props.ts'
import { listSlotNodes } from '../shared/slot-nodes.ts'
import DbfNavigationLink from './DbfNavigationLink.vue'
import type { Destination } from './destination.ts'

/**
 * Reads where a link leads.
 *
 * @param link - Node of the link.
 * @returns The destination with the mark that the app gives to it.
 */
function readDestination(link: VNode): Destination {
  return {
    to: readTextProp(link, 'to') ?? '',
    current: readTextProp(link, 'current') as Destination['current'],
  }
}

/**
 * Lists the nodes inside a node.
 *
 * @param node - Node of a slot.
 * @param slotName - Slot to read if the node is a component.
 * @returns The nodes, or none for a text and an empty element.
 */
function listInnerNodes(node: VNode, slotName: string): VNode[] {
  if (Array.isArray(node.children)) return listSlotNodes(node.children)
  const slots = node.children as Slots | string | null
  const content = typeof slots === 'object' ? slots?.[slotName]?.() : undefined
  return listSlotNodes(content as VNodeArrayChildren | undefined)
}

/**
 * Lists the links in a slot, also those one level below, in the order of the page.
 *
 * @param nodes - Nodes of the slot.
 * @param frames - Components whose links to list, too. Nobody knows what the slots of others need.
 * @returns Where the links lead.
 */
export function listLinks(nodes: VNode[], frames: Component[] = []): Destination[] {
  return nodes.flatMap((node) => {
    if (node.type === DbfNavigationLink) {
      return [readDestination(node), ...listLinks(listInnerNodes(node, 'children'))]
    }
    const isReadable = typeof node.type === 'string' || frames.includes(node.type as Component)
    return isReadable ? listLinks(listInnerNodes(node, 'default'), frames) : []
  })
}
