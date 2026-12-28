/**
 * Texts as an app stores them: as HTML of this editor or another one, or as plain lines that people have written before
 * the scripts were there.
 *
 * @module
 */
import type { Content, JSONContent } from '@tiptap/core'
import { fitsEditor } from './foreign-parts.ts'
import { adoptText } from './foreign-text.ts'

/**
 * Turns a line into a paragraph.
 *
 * @param line - The line.
 * @returns The paragraph as Tiptap describes it.
 */
function writeParagraph(line: string): JSONContent {
  return { type: 'paragraph', content: line ? [{ type: 'text', text: line }] : [] }
}

/**
 * Reads a stored text for the editor. Of a text from another editor, it takes over what it can.
 *
 * @param value - The text as it is stored.
 * @returns What Tiptap can show.
 */
export function readStoredText(value: string): Content {
  if (/<[a-z]/i.test(value)) return fitsEditor(value) ? value : adoptText(value)
  return { type: 'doc', content: value.split(/\r?\n/).map(writeParagraph) }
}
