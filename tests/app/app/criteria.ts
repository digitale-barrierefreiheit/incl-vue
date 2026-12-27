/**
 * All success criteria of WCAG 2.2, which the test app lists in a data table.
 *
 * @module
 */
import type { DbfDataTableColumn, DbfDataTableRecord } from '@digitale-barrierefreiheit/vue'

/**
 * Columns of the table.
 */
export const COLUMNS: DbfDataTableColumn[] = [
  { key: 'kriterium', label: 'Kriterium', sortable: true },
  { key: 'stufe', label: 'Stufe', sortable: true },
  { key: 'prinzip', label: 'Prinzip', sortable: true },
]

/**
 * Principles by the first digit of a criterion.
 */
const PRINCIPLES: Record<string, string> = {
  1: 'Wahrnehmbar',
  2: 'Bedienbar',
  3: 'Verständlich',
  4: 'Robust',
}

/**
 * Names of the criteria for each level, each behind its number.
 */
const NAMES = {
  A: [
    '1.1.1 Nicht-Text-Inhalt',
    '1.2.1 Reines Audio und reines Video (aufgezeichnet)',
    '1.2.2 Untertitel (aufgezeichnet)',
    '1.2.3 Audiodeskription oder Medienalternative (aufgezeichnet)',
    '1.3.1 Info und Beziehungen',
    '1.3.2 Bedeutungstragende Reihenfolge',
    '1.3.3 Sensorische Eigenschaften',
    '1.4.1 Benutzung von Farbe',
    '1.4.2 Audio-Steuerelement',
    '2.1.1 Tastatur',
    '2.1.2 Keine Tastaturfalle',
    '2.1.4 Tastaturkürzel',
    '2.2.1 Zeitvorgaben anpassbar',
    '2.2.2 Anhalten, stoppen, ausblenden',
    '2.3.1 Grenzwert von dreimaligem Blitzen oder weniger',
    '2.4.1 Blöcke umgehen',
    '2.4.2 Seite mit Titel versehen',
    '2.4.3 Fokus-Reihenfolge',
    '2.4.4 Linkzweck (im Kontext)',
    '2.5.1 Zeigergesten',
    '2.5.2 Zeigerabbruch',
    '2.5.3 Beschriftung im Namen',
    '2.5.4 Betätigung durch Bewegung',
    '3.1.1 Sprache der Seite',
    '3.2.1 Bei Fokus',
    '3.2.2 Bei Eingabe',
    '3.2.6 Konsistente Hilfe',
    '3.3.1 Fehlererkennung',
    '3.3.2 Beschriftungen oder Anweisungen',
    '3.3.7 Redundante Eingabe',
    '4.1.2 Name, Rolle, Wert',
  ],
  AA: [
    '1.2.4 Untertitel (live)',
    '1.2.5 Audiodeskription (aufgezeichnet)',
    '1.3.4 Bildschirmausrichtung',
    '1.3.5 Bestimmung des Eingabezwecks',
    '1.4.3 Kontrast (Minimum)',
    '1.4.4 Textgröße ändern',
    '1.4.5 Bilder eines Textes',
    '1.4.10 Umfluss',
    '1.4.11 Nicht-Text-Kontrast',
    '1.4.12 Textabstand',
    '1.4.13 Inhalt bei Überfahren mit dem Zeiger oder Tastaturfokus',
    '2.4.5 Verschiedene Methoden',
    '2.4.6 Überschriften und Beschriftungen',
    '2.4.7 Fokus sichtbar',
    '2.4.11 Fokus nicht verdeckt (Minimum)',
    '2.5.7 Ziehbewegungen',
    '2.5.8 Zielgröße (Minimum)',
    '3.1.2 Sprache von Teilen',
    '3.2.3 Konsistente Navigation',
    '3.2.4 Konsistente Erkennung',
    '3.3.3 Fehlerempfehlung',
    '3.3.4 Fehlervermeidung (rechtliche, finanzielle, Daten)',
    '3.3.8 Barrierefreie Authentifizierung (Minimum)',
    '4.1.3 Statusmeldungen',
  ],
  AAA: [
    '1.2.6 Gebärdensprache (aufgezeichnet)',
    '1.2.7 Erweiterte Audiodeskription (aufgezeichnet)',
    '1.2.8 Medienalternative (aufgezeichnet)',
    '1.2.9 Reines Audio (live)',
    '1.3.6 Bestimmung des Zwecks',
    '1.4.6 Kontrast (erhöht)',
    '1.4.7 Leiser oder kein Hintergrundton',
    '1.4.8 Visuelle Präsentation',
    '1.4.9 Bilder eines Textes (keine Ausnahme)',
    '2.1.3 Tastatur (keine Ausnahme)',
    '2.2.3 Keine Zeitvorgaben',
    '2.2.4 Unterbrechungen',
    '2.2.5 Erneute Authentifizierung',
    '2.2.6 Timeouts',
    '2.3.2 Drei Blitze',
    '2.3.3 Animation durch Interaktionen',
    '2.4.8 Position',
    '2.4.9 Linkzweck (reiner Link)',
    '2.4.10 Abschnittsüberschriften',
    '2.4.12 Fokus nicht verdeckt (erweitert)',
    '2.4.13 Fokus-Aussehen',
    '2.5.5 Zielgröße (erweitert)',
    '2.5.6 Gleichzeitige Eingabemechanismen',
    '3.1.3 Ungewöhnliche Wörter',
    '3.1.4 Abkürzungen',
    '3.1.5 Leseniveau',
    '3.1.6 Aussprache',
    '3.2.5 Änderung auf Anfrage',
    '3.3.5 Hilfe',
    '3.3.6 Fehlervermeidung (alle)',
    '3.3.9 Barrierefreie Authentifizierung (erweitert)',
  ],
}

/**
 * All criteria, in no order that people would expect.
 */
export const CRITERIA: DbfDataTableRecord[] = Object.entries(NAMES).flatMap(([stufe, names]) =>
  names.map((kriterium) => ({
    id: kriterium.split(' ')[0]!,
    kriterium,
    stufe,
    prinzip: PRINCIPLES[kriterium[0]!],
  })),
)

/**
 * Finds the criteria that fit the filters.
 *
 * @param words - Part of the name or of the number, or an empty text for all of them.
 * @param levels - Levels of the criteria, or none for all of them.
 * @returns The criteria that fit both.
 */
export function findCriteria(words: string, levels: string[]): DbfDataTableRecord[] {
  const part = words.toLowerCase()
  return CRITERIA.filter(
    ({ kriterium, stufe }) =>
      String(kriterium).toLowerCase().includes(part) &&
      (levels.length === 0 || levels.includes(String(stufe))),
  )
}
