/**
 * Shows the nodes of a slot that a component has read.
 *
 * @module
 */
import { cloneVNode, type FunctionalComponent, type VNode } from 'vue'

/**
 * Shows the nodes of a slot, each with the attributes that the component around them gives it.
 *
 * @param props - What the component shows.
 * @param props.nodes - Nodes of the slot.
 * @param props.attributesOf - Returns the attributes that a node gets besides its own.
 * @returns The nodes with their attributes.
 */
export const SlotNodes: FunctionalComponent<{
  /** Nodes of the slot. */
  nodes: VNode[]
  /** Returns the attributes that a node gets besides its own. */
  attributesOf: (node: VNode) => Record<string, unknown>
}> = ({ nodes, attributesOf }) => nodes.map((node) => cloneVNode(node, attributesOf(node)))

SlotNodes.props = ['nodes', 'attributesOf']
