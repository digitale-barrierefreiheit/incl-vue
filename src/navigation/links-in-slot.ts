/**
 * Reads from the slot of a navigation where its links lead, before they stand on the page. So the server
 * already sends the marked entry and the open group.
 *
 * @module
 */
import type { Component, VNode } from 'vue'
import DbfAppArea from '../app-frame/DbfAppArea.vue'
import type { Destination } from '../shared/destination.ts'
import { readTextProp } from '../shared/node-props.ts'
import { listInnerNodes } from '../shared/slot-nodes.ts'
import DbfNavigationLink from './DbfNavigationLink.vue'

/**
 * Components that are links of a navigation. All of them say with the same props where they lead.
 */
const LINKS: Component[] = [DbfNavigationLink, DbfAppArea]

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
 * Lists the links in a slot, also those one level below, in the order of the page.
 *
 * @param nodes - Nodes of the slot.
 * @param frames - Components whose links to list, too. Nobody knows what the slots of others need.
 * @returns Where the links lead.
 */
export function listLinks(nodes: VNode[], frames: Component[] = []): Destination[] {
  return nodes.flatMap((node) => {
    if (LINKS.includes(node.type as Component)) {
      return [readDestination(node), ...listLinks(listInnerNodes(node, 'children'))]
    }
    const isReadable = typeof node.type === 'string' || frames.includes(node.type as Component)
    return isReadable ? listLinks(listInnerNodes(node), frames) : []
  })
}
