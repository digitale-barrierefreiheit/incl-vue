/**
 * What comes into a text when people paste something or drag it there.
 *
 * @module
 */
import { Extension } from '@tiptap/core'
import type { Slice } from '@tiptap/pm/model'
import { Plugin } from '@tiptap/pm/state'
import { fitsEditor } from './foreign-parts.ts'
import { adoptText } from './foreign-text.ts'
import { describeLostFiles, describeLostPictures } from './lost-files.ts'
import { pasteAddress } from './pasted-address.ts'

/**
 * Sign by which the browser knows a text that people have copied in such an editor.
 */
const OWN_SIGN = 'data-pm-slice'

/**
 * Turns a pasted text into one that this editor knows. What comes from this editor stays as it is.
 *
 * @param html - The text as HTML.
 * @returns The new text as HTML.
 */
function adoptPasted(html: string): string {
  return html.includes(OWN_SIGN) && fitsEditor(html) ? html : adoptText(html, true)
}

/**
 * Lets an editor take over what people paste or drag into its text.
 *
 * @param say - Tells screen readers something that everyone else sees.
 * @returns The part of the editor that does so.
 */
export function createPasting(say: (sentence: string) => void): Extension {
  /**
   * Tells people about a loss.
   *
   * @param sentence - What to say, or an empty text if nothing is lost.
   */
  function sayLoss(sentence: string): void {
    if (sentence) say(sentence)
  }

  /**
   * Keeps files out of a text. Otherwise what is marked would disappear, or the browser would show the file in the place
   * of the page.
   *
   * @param content - What would come into the text.
   * @param data - What people have copied or dragged.
   * @returns Whether nothing is left that could come into the text.
   */
  function keepOut(content: Slice, data: DataTransfer | null): boolean {
    if (content.size > 0) return false
    sayLoss(describeLostFiles([...(data?.files ?? [])]))
    return true
  }

  return Extension.create({
    name: 'pasting',
    priority: 1000,
    addProseMirrorPlugins() {
      const { editor } = this
      return [
        new Plugin({
          props: {
            transformPastedHTML: (html) => {
              sayLoss(describeLostPictures(html))
              return adoptPasted(html)
            },
            handlePaste: (_, { clipboardData }, content) => {
              if (keepOut(content, clipboardData)) return true
              const isLink = pasteAddress(editor, clipboardData?.getData('text/plain') ?? '')
              if (isLink) say('Link eingefügt.')
              return isLink
            },
            handleDrop: (_, { dataTransfer }, content) => keepOut(content, dataTransfer),
          },
        }),
      ]
    },
  })
}
