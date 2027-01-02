/**
 * Groups among the areas of an app.
 *
 * @module
 */
import type { VNode } from 'vue'
import DbfNavigationGroup from '../navigation/DbfNavigationGroup.vue'
import { listInnerNodes } from '../shared/slot-nodes.ts'

/**
 * Tells whether some of the areas stand in a group that people open and close.
 *
 * @param nodes - Nodes of the slot for the areas.
 * @returns Whether there is a group. Nobody knows of one inside a component of the app.
 */
export function holdsGroup(nodes: VNode[]): boolean {
  return nodes.some(
    (node) =>
      node.type === DbfNavigationGroup ||
      (typeof node.type === 'string' && holdsGroup(listInnerNodes(node))),
  )
}
