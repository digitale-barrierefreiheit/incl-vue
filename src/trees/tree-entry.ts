/**
 * Entries of a tree, as far as it matters which one is the current one.
 *
 * @module
 */
import type { Destination } from '../shared/destination.ts'

/**
 * Describes where an entry leads. By itself, only the entry of the current page is the current one: one for the area
 * around the page or for a section of it would name something else.
 *
 * @param to - Path or address to which the entry leads.
 * @param current - Whether the app calls the entry the current one, or `undefined` if it leaves that to the tree.
 * @returns The destination.
 */
export function describeEntry(to: string, current: boolean | undefined): Destination {
  if (current === undefined) return { to, isPageOnly: true }
  return { to, current: current ? 'page' : 'none' }
}
