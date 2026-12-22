/**
 * Reads the props that an app gives to a component, before the component itself is set up.
 *
 * @module
 */
import { camelize, type VNode } from 'vue'
import { isComponent } from './slot-nodes.ts'

/**
 * Finds a prop, however the app writes its name.
 *
 * @param node - Node of the component.
 * @param name - Name of the prop in camel case.
 * @returns The value of the prop in a list, or an empty list if the app gives no such prop.
 */
function findProp(node: VNode, name: string): unknown[] {
  return Object.entries(node.props ?? {})
    .filter(([writtenName]) => camelize(writtenName) === name)
    .map(([, value]) => value)
}

/**
 * Tells whether an app gives a prop to a component, even if its value is still `undefined`.
 *
 * @param node - Node of the component.
 * @param name - Name of the prop in camel case.
 * @returns Whether the app gives the prop.
 */
export function hasProp(node: VNode, name: string): boolean {
  return findProp(node, name).length > 0
}

/**
 * Reads a prop that holds a text.
 *
 * @param node - Node of the component.
 * @param name - Name of the prop in camel case.
 * @returns The text, or `undefined` without one.
 */
export function readTextProp(node: VNode, name: string): string | undefined {
  const [value] = findProp(node, name)
  return typeof value === 'string' ? value : undefined
}

/**
 * Reads a prop that is either on or off.
 *
 * @param node - Node of the component.
 * @param name - Name of the prop in camel case.
 * @returns Whether the prop is on, as it also is when a template names it without a value.
 */
export function isPropOn(node: VNode, name: string): boolean {
  const [value] = findProp(node, name)
  return value === '' || Boolean(value)
}

/**
 * Tells whether the components in a slot differ in a prop that is either on or off.
 *
 * @param nodes - Nodes of the slot.
 * @param name - Name of the prop in camel case.
 * @returns Whether the prop is on for some of the components, but not for all.
 */
export function isPropMixed(nodes: VNode[], name: string): boolean {
  return new Set(nodes.filter(isComponent).map((node) => isPropOn(node, name))).size > 1
}
