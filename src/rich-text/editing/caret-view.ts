/**
 * Brings the caret into view while the focus is on a button of the toolbar. The editor itself only scrolls while people
 * write.
 *
 * @module
 */
import type { EditorView } from '@tiptap/pm/view'
import { listSurroundings } from '../../shared/surroundings.ts'
import { GAP } from './bar-room.ts'

/**
 * Scrolls the text and everything around it until people see the line with the caret below the toolbar.
 *
 * @param view - Text of the editor.
 * @param bar - The toolbar, which stays where it is.
 */
export function bringCaretIntoView(view: EditorView, bar: HTMLElement): void {
  const start = bar.getBoundingClientRect().bottom + GAP
  for (const box of [view.dom, ...listSurroundings(view.dom)]) {
    const end = Math.min(box.getBoundingClientRect().bottom, innerHeight) - GAP
    const line = view.coordsAtPos(view.state.selection.head)
    const above = Math.min(line.top - start, 0)
    const below = Math.max(line.bottom - end, 0)
    box.scrollBy({ top: above || below, behavior: 'instant' })
  }
}
