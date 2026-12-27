/**
 * Groups of actions in the toolbar of a data table.
 *
 * @module
 */
import type { DbfDataTableAction } from './contents.ts'

/**
 * Divides actions into groups.
 *
 * @param actions - Actions in their order.
 * @returns The groups. The first one begins with the first action, every other one where the app says so.
 */
export function groupActions(actions: DbfDataTableAction[]): DbfDataTableAction[][] {
  const groups: DbfDataTableAction[][] = []
  for (const action of actions) {
    if (action.startsGroup || groups.length === 0) groups.push([action])
    else groups.at(-1)!.push(action)
  }
  return groups
}
