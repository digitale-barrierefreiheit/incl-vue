/**
 * Options of the selection lists in the test app, the same as in the examples of the manual.
 *
 * @module
 */
import type { DbfSelectionOption } from '@digitale-barrierefreiheit/vue'

/**
 * Languages: first the eight most frequent ones, then all others, both by the alphabet.
 */
export const LANGUAGES: DbfSelectionOption[] = [
  { value: 'ar', label: 'Arabisch' },
  { value: 'de', label: 'Deutsch' },
  { value: 'gsg', label: 'Deutsche Gebärdensprache', synonyms: ['DGS'] },
  { value: 'en', label: 'Englisch' },
  { value: 'pl', label: 'Polnisch' },
  { value: 'ru', label: 'Russisch' },
  { value: 'tr', label: 'Türkisch' },
  { value: 'uk', label: 'Ukrainisch' },
  { value: 'bg', label: 'Bulgarisch' },
  { value: 'da', label: 'Dänisch' },
  { value: 'et', label: 'Estnisch' },
  { value: 'fi', label: 'Finnisch' },
  { value: 'fr', label: 'Französisch' },
  { value: 'el', label: 'Griechisch' },
  { value: 'ga', label: 'Irisch', synonyms: ['Gälisch'] },
  { value: 'it', label: 'Italienisch' },
  { value: 'hr', label: 'Kroatisch' },
  { value: 'lv', label: 'Lettisch' },
  { value: 'lt', label: 'Litauisch' },
  { value: 'mt', label: 'Maltesisch' },
  { value: 'nl', label: 'Niederländisch', synonyms: ['Holländisch', 'Flämisch'] },
  { value: 'pt', label: 'Portugiesisch' },
  { value: 'ro', label: 'Rumänisch' },
  { value: 'sv', label: 'Schwedisch' },
  { value: 'sk', label: 'Slowakisch' },
  { value: 'sl', label: 'Slowenisch' },
  { value: 'es', label: 'Spanisch' },
  { value: 'cs', label: 'Tschechisch' },
  { value: 'hu', label: 'Ungarisch' },
]

/**
 * Success criteria of the WCAG for level AA by their numbers.
 */
export const CRITERIA: DbfSelectionOption[] = [
  { value: '1.2.4', label: '1.2.4 Untertitel (Live)' },
  { value: '1.2.5', label: '1.2.5 Audiodeskription (aufgezeichnet)' },
  { value: '1.3.4', label: '1.3.4 Bildschirmausrichtung' },
  { value: '1.3.5', label: '1.3.5 Bestimmung des Eingabezwecks' },
  { value: '1.4.3', label: '1.4.3 Kontrast (Minimum)', synonyms: ['Farben'] },
  { value: '1.4.4', label: '1.4.4 Textgröße ändern', synonyms: ['Vergrößern'] },
  { value: '1.4.5', label: '1.4.5 Bilder eines Textes' },
  { value: '1.4.10', label: '1.4.10 Umfluss', synonyms: ['Reflow', 'Zoom'] },
  { value: '1.4.11', label: '1.4.11 Nicht-Text-Kontrast' },
  { value: '1.4.12', label: '1.4.12 Textabstand' },
  { value: '1.4.13', label: '1.4.13 Inhalt bei Überfahren mit dem Zeiger oder Tastaturfokus' },
  { value: '2.4.5', label: '2.4.5 Verschiedene Methoden' },
  { value: '2.4.6', label: '2.4.6 Überschriften und Beschriftungen' },
  { value: '2.4.7', label: '2.4.7 Fokus sichtbar', synonyms: ['Tastatur'] },
  { value: '2.4.11', label: '2.4.11 Fokus nicht verdeckt (Minimum)', synonyms: ['Tastatur'] },
  { value: '2.5.7', label: '2.5.7 Ziehbewegungen' },
  { value: '2.5.8', label: '2.5.8 Zielgröße (Minimum)' },
  { value: '3.1.2', label: '3.1.2 Sprache von Teilen' },
  { value: '3.2.3', label: '3.2.3 Konsistente Navigation' },
  { value: '3.2.4', label: '3.2.4 Konsistente Erkennung' },
  { value: '3.3.3', label: '3.3.3 Fehlerempfehlung' },
  { value: '3.3.4', label: '3.3.4 Fehlervermeidung (rechtliche, finanzielle, Daten)' },
  { value: '3.3.8', label: '3.3.8 Barrierefreie Authentifizierung (Minimum)' },
  { value: '4.1.3', label: '4.1.3 Statusmeldungen' },
]
