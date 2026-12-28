/**
 * Makes a link of marked words when people paste an address.
 *
 * @module
 */
import type { Editor } from '@tiptap/core'
import { completeAddress, isSurelyAddress } from '../link-address.ts'
import { putLink } from './text-links.ts'

/**
 * Lets the words that are marked lead to a pasted address. An old address that is marked makes room for the new one, and
 * so do several paragraphs.
 *
 * @param editor - Editor with the text.
 * @param pasted - Words that people paste.
 * @returns Whether that has happened. Otherwise the words come into the text like any others.
 */
export function pasteAddress(editor: Editor, pasted: string): boolean {
  const { doc, selection } = editor.state
  const { from, to, empty, $from, $to } = selection
  const words = pasted.trim()
  const address = isSurelyAddress(words) ? completeAddress(words) : ''
  if (empty || !address || !$from.sameParent($to)) return false
  const marked = doc.textBetween(from, to, ' ').trim()
  const place = { from, to, address: '', words: marked }
  putLink(editor, place, { address, words: isSurelyAddress(marked) ? words : marked })
  return true
}
