/**
 * Cell in the row of a record.
 *
 * @module
 */
import { h, type FunctionalComponent, type VNode } from 'vue'
import { hasProp } from '../shared/node-props.ts'
import { listSlotNodes } from '../shared/slot-nodes.ts'
import type { DbfDataTableColumn, DbfDataTableRecord } from './contents.ts'
import { isMissing } from './record-sorting.ts'
import { NO_VALUE } from './table-words.ts'

/**
 * Tells whether a node of a slot is a link.
 *
 * @param node - Node of the slot.
 * @returns Whether it is an `<a>` or a component that renders one.
 */
function isLink(node: VNode): boolean {
  return node.type === 'a' || hasProp(node, 'to') || hasProp(node, 'href')
}

/**
 * Shows what a record says in a column. The cell of its name is the head of the row, so that screen readers read it
 * when people go from row to row.
 *
 * @param props - What the component shows.
 * @param props.column - Column in which the cell stands.
 * @param props.record - Record of the row.
 * @param props.isName - Whether the cell names the record.
 * @param context - Context of the component.
 * @param context.slots - What the app shows instead of the value, as its default slot.
 * @returns The cell.
 */
export const RecordCell: FunctionalComponent<{
  /** Column in which the cell stands. */
  column: DbfDataTableColumn
  /** Record of the row. */
  record: DbfDataTableRecord
  /** Whether the cell names the record. */
  isName: boolean
}> = ({ column, record, isName }, { slots }) => {
  const value = record[column.key]
  const nodes = isMissing(value) ? [] : listSlotNodes([slots.default?.()])
  const content = nodes.length > 0 ? nodes : String(isMissing(value) ? NO_VALUE : value)
  const classes = { numeric: column.numeric, 'record-link': isName && nodes.some(isLink) }
  return isName
    ? h('th', { scope: 'row', role: 'rowheader', class: classes }, content)
    : h('td', { role: 'cell', class: classes, 'data-label': column.label }, content)
}

RecordCell.props = ['column', 'record', 'isName']
