/**
 * Reads from the slot of a tree or of a branch where its entries lead, before they stand on the page. So the server
 * already sends the marked entry and the open branches.
 *
 * @module
 */
import type { Component, VNode } from 'vue'
import type { Destination } from '../shared/destination.ts'
import { isPropOn, readTextProp } from '../shared/node-props.ts'
import { listInnerNodes } from '../shared/slot-nodes.ts'
import DbfTreeLink from './DbfTreeLink.vue'
import { describeEntry } from './tree-entry.ts'

/**
 * Reads what the app says about an entry.
 *
 * @param entry - Node of the entry.
 * @returns Whether the app calls it the current one, or `undefined` if the app leaves that to the tree.
 */
function readCurrent(entry: VNode): boolean | undefined {
  return entry.props?.current === undefined ? undefined : isPropOn(entry, 'current')
}

/**
 * Lists the entries in a slot, also those in its branches, in the order of the page. Those inside components of the
 * app are missing, because nobody knows what their slots need.
 *
 * @param nodes - Nodes of the slot.
 * @param branch - Component of a branch.
 * @returns Where the entries lead.
 */
export function listEntries(nodes: VNode[], branch: Component): Destination[] {
  return nodes.flatMap((node) => {
    if (node.type === DbfTreeLink) {
      return [describeEntry(readTextProp(node, 'to') ?? '', readCurrent(node))]
    }
    return node.type === branch ? listEntries(listInnerNodes(node), branch) : []
  })
}
