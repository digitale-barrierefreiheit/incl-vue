/**
 * How people start a screen reader, with which they try out whether a defect is fixed.
 *
 * @module
 */

/**
 * Screen reader of a device.
 */
export interface ScreenReader {
  /** Name of its section in the address. */
  id: string
  /** Device, in one word. */
  device: string
  /** Title of its section. */
  title: string
  /** What people do one after the other. */
  steps: string[]
}

/**
 * The screen readers that most people use.
 */
export const SCREEN_READERS: ScreenReader[] = [
  {
    id: 'windows',
    device: 'Windows',
    title: 'NVDA unter Windows',
    steps: [
      'Installiere NVDA. Das Programm kostet nichts.',
      'Starte es mit Strg\u00A0+\u00A0Alt\u00A0+\u00A0N.',
      'Geh mit der Tabulatortaste zu der Stelle und hör zu.',
      'Beende es mit Einfg\u00A0+\u00A0Q.',
    ],
  },
  {
    id: 'mac',
    device: 'Mac',
    title: 'VoiceOver am Mac',
    steps: [
      'Starte VoiceOver mit Befehl\u00A0+\u00A0F5.',
      'Geh mit der Tabulatortaste zu der Stelle und hör zu.',
      'Beende es auch mit Befehl\u00A0+\u00A0F5.',
    ],
  },
  {
    id: 'iphone',
    device: 'iPhone',
    title: 'VoiceOver auf dem iPhone',
    steps: [
      'Öffne die Einstellungen, dann „Bedienungshilfen“ und „VoiceOver“, und schalte es ein.',
      'Wisch mit einem Finger nach rechts, bis du zu der Stelle kommst.',
      'Tippe zweimal, um etwas zu öffnen.',
    ],
  },
  {
    id: 'android',
    device: 'Android',
    title: 'TalkBack auf Android',
    steps: [
      'Öffne die Einstellungen, dann „Bedienungshilfen“ und „TalkBack“, und schalte es ein.',
      'Wisch mit einem Finger nach rechts, bis du zu der Stelle kommst.',
      'Tippe zweimal, um etwas zu öffnen.',
    ],
  },
]
