/**
 * What a text can contain, as parts for Tiptap. Tiptap can do much more, but what does not stand here falls away, also
 * when people paste it: colors, fonts and pictures, for example.
 *
 * @module
 */
import { Mark, type Attributes, type Extensions } from '@tiptap/core'
import { Bold } from '@tiptap/extension-bold'
import { Document } from '@tiptap/extension-document'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Heading } from '@tiptap/extension-heading'
import { Link } from '@tiptap/extension-link'
import { BulletList, ListItem, OrderedList } from '@tiptap/extension-list'
import { Paragraph } from '@tiptap/extension-paragraph'
import { Text } from '@tiptap/extension-text'
import { Selection, UndoRedo } from '@tiptap/extensions'
import { isSurelyAddress } from '../link-address.ts'

/**
 * Takes away the keys that Tiptap gives to a part. They would pass by the buttons, which say what they do.
 */
const WITHOUT_KEYS = { addKeyboardShortcuts: () => ({}) }

/**
 * List with numbers. It always counts from 1, and „1. Januar“ does not become a list when people paste it.
 */
const NumberedList = OrderedList.extend({
  addAttributes: () => ({}),
  addProseMirrorPlugins: () => [],
})

/**
 * Headings of a text. Level 1 belongs to the title of the page. Headings are always bold, which is why no word in them
 * can be.
 */
const TextHeading = Heading.extend({ ...WITHOUT_KEYS, marks: 'link language' }).configure({
  levels: [2, 3],
})

/**
 * Entry of a list. It holds a single paragraph and no other list, and the Tab key does not indent it: that key always
 * leads out of the text.
 */
const ListEntry = ListItem.extend({
  content: 'paragraph',
  addKeyboardShortcuts: () => ({
    Enter: ({ editor }) => editor.commands.splitListItem('listItem'),
  }),
})

/**
 * Link that opens in the same tab. Of what people paste, only addresses become links, and while people type nothing
 * does.
 */
const TextLink = Link.extend({
  addAttributes() {
    const { href } = this.parent!() as Attributes
    return { href }
  },
}).configure({
  openOnClick: false,
  linkOnPaste: false,
  autolink: false,
  defaultProtocol: 'https',
  shouldAutoLink: isSurelyAddress,
  HTMLAttributes: { rel: null, target: null },
})

/**
 * Words in another language, so that screen readers pronounce them right. The page is German: what is marked as German
 * stands in no other language.
 */
const Language = Mark.create({
  name: 'language',
  addAttributes: () => ({ lang: { default: 'en' } }),
  parseHTML: () => [{ tag: 'span[lang]:not([lang|="de"])' }],
  renderHTML: ({ HTMLAttributes }) => ['span', HTMLAttributes, 0],
})

/**
 * Shows what is marked also while the focus is on a button.
 */
const MarkedWords = Selection.configure({ className: 'rich-text-editor-selection' })

/**
 * Everything that a text can contain, and its way back to what it was before.
 */
export const TEXT_PARTS: Extensions = [
  Document,
  Paragraph.extend(WITHOUT_KEYS),
  Text,
  HardBreak,
  Bold,
  BulletList,
  NumberedList,
  UndoRedo,
  TextHeading,
  ListEntry,
  TextLink,
  Language,
  MarkedWords,
]
