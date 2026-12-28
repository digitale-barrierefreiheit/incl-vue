/**
 * Text in which people write, with headings, lists and links. The component of the editor loads this part, together with
 * Tiptap, only once an editor stands on the page.
 *
 * @module
 */
import { Editor } from '@tiptap/core'
import type { ButtonName, ButtonStates, TextCommand, TextSwitch } from '../buttons.ts'
import { keepBarRoom, measureBarRoom } from './bar-room.ts'
import { BrowserKeys } from './browser-keys.ts'
import { createButtonKeys } from './button-keys.ts'
import { bringCaretIntoView } from './caret-view.ts'
import { describeChange } from './change-words.ts'
import { canChange, changeText, listSwitchedOn } from './commands.ts'
import { fitsEditor } from './foreign-parts.ts'
import { createBarHold } from './held-bar.ts'
import { createPasting } from './pasting.ts'
import { readStoredText } from './stored-text.ts'
import { fillTextArea } from './text-area.ts'
import { findLink, putLink, removeLink, type PlacedLink, type TextLink } from './text-links.ts'
import { TEXT_PARTS } from './text-parts.ts'
import { leadToChange } from './way-to-change.ts'
import { connectWays } from './ways.ts'

/**
 * What the text needs from the component of the editor.
 */
export interface RichTextPage {
  /** Label of the text. */
  label: HTMLElement
  /** Text area of the form, which holds the text as HTML. */
  area: HTMLTextAreaElement
  /** Element in which people write. */
  text: HTMLElement
  /** Toolbar above it. */
  bar: HTMLElement
  /** Place of the caret if people have begun to write in the text area already. */
  caret?: number
  /** Tells which switches the toolbar has. */
  listSwitches: () => readonly TextSwitch[]
  /** Presses a button of the toolbar. */
  pressButton: (name: ButtonName) => void
  /** Lets screen readers say something that everyone else sees. */
  say: (sentence: string) => void
  /** Lets the buttons show whether they are on and whether they can do something. */
  showButtons: (buttons: ButtonStates) => void
  /** Warns people of a stored text that would lose something here, or takes the warning back. */
  warnOfLoss: (losesSomething: boolean) => void
}

/**
 * Text in which people write.
 */
export interface RichText {
  /** Does what a button stands for. After „Rückgängig“ with the pointer, the page scrolls in another way than with a key. */
  press: (command: TextCommand, isByPointer?: boolean) => void
  /** Shows another text, which comes from the app and not from people. */
  replace: (value: string) => void
  /** Lets the buttons show again what they stand for, after the toolbar has got others. */
  showButtons: () => void
  /** Finds the link in which people are, or the place for a new one. */
  findLink: () => PlacedLink
  /** Puts a link into the text and leads people back there. */
  putLink: (place: PlacedLink, link: TextLink) => void
  /** Takes a link out of the text and leads people back there. */
  removeLink: (place: PlacedLink) => void
  /** Leads into the text and brings the caret into view. */
  goToCaret: () => void
  /** Puts the caret back where it was, once the browser has given the focus back to the text. */
  restoreCaret: () => void
  /** Takes the text off the page. */
  close: () => void
}

/**
 * Puts the caret where people have begun to write in the text area, so that they go on there. With every paragraph
 * before it, the editor counts one place more.
 *
 * @param editor - The editor.
 * @param value - What stands in the text area.
 * @param caret - Place of the caret there.
 */
function continueWriting(editor: Editor, value: string, caret: number): void {
  const lines = value.slice(0, caret).split('\n')
  editor.commands.setTextSelection(caret + lines.length)
  editor.view.focus()
}

/**
 * Opens a text on the page, so that people can write in it.
 *
 * @param page - What the text needs from the component of the editor.
 * @returns The text.
 */
export function openRichText(page: RichTextPage): RichText {
  const { label, area, text, bar, caret, listSwitches, say } = page
  const { value } = area

  /**
   * What ends all listening.
   */
  const end = new AbortController()

  /**
   * Room around the caret that the browser keeps free when it scrolls there, so that the toolbar never covers the line in
   * which people write.
   */
  const room = {
    /**
     * Room above it.
     *
     * @returns The height in pixels.
     */
    get top(): number {
      return measureBarRoom(bar)
    },
    right: 0,
    bottom: 8,
    left: 0,
  }

  const editor = new Editor({
    element: { mount: text },
    content: readStoredText(value),
    extensions: [
      createButtonKeys(page.pressButton),
      createPasting(say),
      BrowserKeys,
      ...TEXT_PARTS,
    ],
    injectCSS: false,
    enableInputRules: false,
    enablePasteRules: ['link'],
    editorProps: { scrollMargin: room, scrollThreshold: room },
  })
  const kept = fillTextArea(editor, area, end.signal)
  const holdBar = createBarHold(bar, text, end.signal)

  /**
   * Lets the buttons show what they stand for where the caret is.
   */
  function showButtons(): void {
    const switches = listSwitches()
    const commands: TextCommand[] = ['undo', 'redo', ...switches]
    page.showButtons({
      on: listSwitchedOn(editor.state, switches),
      gray: commands.filter((command) => !canChange(command, editor)),
    })
  }

  /**
   * Does what a button stands for. „Rückgängig“ and „Wiederholen“ also lead to the place that they change. With a key,
   * people stay in the text, which scrolls there. After a press of the button, the toolbar stays where it is, so that they
   * can press it again.
   *
   * @param command - What the button stands for.
   * @param isByPointer - Whether people have pressed it with the pointer.
   */
  function press(command: TextCommand, isByPointer?: boolean): void {
    const before = editor.state.doc
    changeText(command, editor, listSwitches())
    if (command !== 'undo' && command !== 'redo') return
    const change = leadToChange(editor, before)
    if (!change) return
    if (editor.isFocused && !isByPointer) editor.commands.scrollIntoView()
    else if (holdBar()) bringCaretIntoView(editor.view, bar)
    say(describeChange(change, editor.state, listSwitches()))
  }

  /**
   * Shows another text of the app, unless it only repeats what it has heard from the editor.
   *
   * @param other - The other text.
   */
  function replace(other: string): void {
    if (other === kept.read()) return
    kept.replace(other)
    page.warnOfLoss(!fitsEditor(other))
    showButtons()
  }

  /**
   * Leads into the text, where the caret stands.
   */
  function focus(): void {
    editor.view.focus()
  }

  /**
   * Leads into the text and brings the caret into view.
   */
  function goToCaret(): void {
    focus()
    editor.commands.scrollIntoView()
  }

  /**
   * Puts the caret back where it was after a dialog has closed. The browser only gives the focus back, and only if the
   * text had it before.
   */
  function restoreCaret(): void {
    if (editor.view.hasFocus()) focus()
  }

  /**
   * Takes the text off the page.
   */
  function close(): void {
    end.abort()
    editor.destroy()
  }

  keepBarRoom(editor, bar, end.signal)
  connectWays({ label, bar, text, goToText: goToCaret, focusText: focus, end: end.signal })
  editor.on('transaction', showButtons)
  showButtons()
  page.warnOfLoss(!fitsEditor(value))
  if (caret !== undefined) continueWriting(editor, value, caret)

  return {
    press,
    replace,
    showButtons,
    findLink: () => findLink(editor.state),
    putLink: (place, link) => {
      focus()
      putLink(editor, place, link)
    },
    removeLink: (place) => {
      focus()
      removeLink(editor, place)
    },
    goToCaret,
    restoreCaret,
    close,
  }
}
