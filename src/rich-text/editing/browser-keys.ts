/**
 * Keys that belong to the browser, although people write in a text.
 *
 * @module
 */
import { Extension } from '@tiptap/core'
import { Plugin } from '@tiptap/pm/state'

/**
 * Leaves the Escape key to the browser, which closes a popover with it, and shows the caret after people have come back
 * with the Tab key. In a long text, Firefox does not do so.
 */
export const BrowserKeys = Extension.create({
  name: 'browserKeys',
  addProseMirrorPlugins() {
    const { editor } = this
    return [
      new Plugin({
        props: {
          handleDOMEvents: {
            keydown: (_, { key }) => key === 'Escape',
            keyup: (_, { key }) => {
              if (key === 'Tab') editor.commands.scrollIntoView()
            },
          },
        },
      }),
    ]
  },
})
