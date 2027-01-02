/**
 * Finds the entry of a header that leads to the page on which people are already.
 *
 * @module
 */
import type { VNode } from 'vue'
import DbfCallToAction from '../links/DbfCallToAction.vue'
import { leadsToPage } from '../shared/destination.ts'
import { readTextProp } from '../shared/node-props.ts'
import { listInnerNodes } from '../shared/slot-nodes.ts'

/**
 * Tells whether an entry is a call to action that leads to the open page, where a click on it would do nothing.
 *
 * @param entry - Node of the entry.
 * @param address - Address of the open page, if somebody knows it.
 * @returns Whether the entry holds such a call.
 */
export function isCallToPage(entry: VNode, address: string | undefined): boolean {
  return listInnerNodes(entry).some(
    (node) => node.type === DbfCallToAction && leadsToPage(readTextProp(node, 'to') ?? '', address),
  )
}
