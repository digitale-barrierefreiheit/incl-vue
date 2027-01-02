/**
 * The four looks of a frame with a column, between which people can switch in the demo.
 *
 * @module
 */

/**
 * Look of the frame.
 */
export interface Variant {
  /** Value of the prop `variant` of `DbfAppFrame`. */
  value: 'plain' | 'emphasis' | 'emphasis-plain-column' | 'one-column'
  /** Name as the manual writes it. */
  name: string
  /** Name where there is little room. */
  shortName: string
  /** When the manual advises to take it. */
  hint: string
}

/**
 * All looks in the order of the manual. The first one is the usual one.
 */
export const VARIANTS: Variant[] = [
  {
    value: 'plain',
    name: 'Schlichter Kopf, getönte Spalte',
    shortName: 'Schlichter Kopf',
    hint: 'Passt, wenn nichts für eine andere spricht.',
  },
  {
    value: 'emphasis',
    name: 'Dunkelblauer Kopf, getönte Spalte',
    shortName: 'Dunkelblauer Kopf',
    hint: 'Passt, wenn man auf den ersten Blick sehen soll, dass man in der App ist.',
  },
  {
    value: 'emphasis-plain-column',
    name: 'Dunkelblauer Kopf, schlichte Spalte',
    shortName: 'Schlichte Spalte',
    hint: 'Passt, wenn der Inhalt selbst viele farbige Flächen hat.',
  },
  {
    value: 'one-column',
    name: 'Alles in einer Spalte',
    shortName: 'Eine Spalte',
    hint: 'Passt, wenn viel in ein niedriges Fenster passen soll.',
  },
]
