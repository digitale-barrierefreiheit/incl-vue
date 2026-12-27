/**
 * Symbols that may stand without a word in a toolbar, because many people know them from text editors.
 *
 * @module
 */

/**
 * Names of the symbols.
 */
export const KNOWN_SYMBOLS: ReadonlySet<string> = new Set([
  'undo',
  'redo',
  'heading',
  'subheading',
  'bold',
  'link',
  'list',
  'list-numbered',
  'search',
  'print',
])
