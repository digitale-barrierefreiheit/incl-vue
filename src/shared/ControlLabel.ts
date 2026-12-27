/**
 * Label of a control that holds its words itself, such as a checkbox, a segment or a button of a toolbar.
 *
 * @module
 */
import { h, type FunctionalComponent } from 'vue'
import { isText, listSlotNodes } from './slot-nodes.ts'

/**
 * Shows the label of a control. Plain text gets no element of its own, because Chrome would give it to
 * screen readers twice then: as the name of a choice and as a text beside it. A label that is more
 * than text gets one, which keeps its parts together beside the input or the symbol.
 *
 * @param props - What the component shows.
 * @param props.visuallyHidden - Whether only screen readers read the label.
 * @param context - Context of the component.
 * @param context.slots - The label, as its default slot.
 * @returns The label.
 */
export const ControlLabel: FunctionalComponent<{
  /** Whether only screen readers read the label. */
  visuallyHidden?: boolean
}> = ({ visuallyHidden }, { slots }) => {
  const nodes = listSlotNodes(slots.default?.())
  if (visuallyHidden) return h('span', { class: 'visually-hidden' }, nodes)
  return nodes.every(isText) ? nodes : h('span', nodes)
}

ControlLabel.props = ['visuallyHidden']
