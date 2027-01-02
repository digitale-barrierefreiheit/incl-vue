/**
 * Templates for inspections: what people check in a certain kind of page, screen or document.
 *
 * @module
 */

/**
 * List of everything that people check.
 */
export interface Template {
  /** Name in the address. */
  slug: string
  /** Name that people read. */
  name: string
  /** What has to be right. */
  checks: string[]
}

/**
 * Templates that belong together.
 */
export interface TemplateFolder {
  /** Name of the folder. */
  name: string
  /** Its templates. */
  templates: Template[]
}

/**
 * All templates.
 */
export const TEMPLATE_FOLDERS: TemplateFolder[] = [
  {
    name: 'Websites',
    templates: [
      {
        slug: 'startseite',
        name: 'Startseite',
        checks: [
          'Die Seite hat genau eine Überschrift der ersten Stufe.',
          'Ein Link am Anfang führt gleich zum Inhalt.',
          'Jedes Bild, das etwas zeigt, hat einen Alternativtext.',
          'Alles geht auch mit der Tastatur, und der Fokus ist immer zu sehen.',
        ],
      },
      {
        slug: 'formular',
        name: 'Formular',
        checks: [
          'Jedes Feld hat eine Beschriftung, die immer zu sehen ist.',
          'Fehler stehen in Worten am Feld und sagen, wie es richtig ist.',
          'Name und E-Mail-Adresse kann der Browser ausfüllen.',
          'Klappt das Absenden nicht, bleibt alles in den Feldern stehen.',
        ],
      },
      {
        slug: 'suche',
        name: 'Suche',
        checks: [
          'Das Suchfeld sagt, was es durchsucht.',
          'Auch Screenreader erfahren, wie viele Treffer es gibt.',
          'Ohne Treffer führt ein Link zurück zu allen Einträgen.',
        ],
      },
      {
        slug: 'navigation',
        name: 'Navigation',
        checks: [
          'Sie steht auf jeder Seite an derselben Stelle.',
          'Der Bereich, in dem man ist, ist markiert, und nicht nur mit einer Farbe.',
          'Nichts öffnet sich schon, wenn nur der Mauszeiger darüber steht.',
        ],
      },
    ],
  },
  {
    name: 'Apps',
    templates: [
      {
        slug: 'anmeldung',
        name: 'Anmeldung',
        checks: [
          'Ein Passwort-Manager kann die Felder ausfüllen.',
          'Einen Code kann man einfügen.',
          'Niemand muss ein Bilderrätsel lösen.',
        ],
      },
      {
        slug: 'liste',
        name: 'Liste',
        checks: [
          'Mit doppelter Schriftgröße ist alles zu lesen.',
          'Was man mit einer Wischgeste tut, geht auch mit einem Button.',
          'Die Liste dreht sich mit dem Gerät.',
        ],
      },
    ],
  },
  {
    name: 'Dokumente',
    templates: [
      {
        slug: 'pdf',
        name: 'PDF',
        checks: [
          'Überschriften, Listen und Tabellen sind ausgezeichnet.',
          'Screenreader lesen alles in der richtigen Reihenfolge vor.',
          'Das Dokument nennt seinen Titel und seine Sprache.',
        ],
      },
      {
        slug: 'praesentation',
        name: 'Präsentation',
        checks: [
          'Jede Folie hat einen eigenen Titel.',
          'Kein Text steht nur in einem Bild.',
          'Videos haben Untertitel.',
        ],
      },
    ],
  },
]

/**
 * Finds a template.
 *
 * @param slug - Its name in the address.
 * @returns The template, if there is one.
 */
export function findTemplate(slug?: string): Template | undefined {
  return TEMPLATE_FOLDERS.flatMap(({ templates }) => templates).find((one) => one.slug === slug)
}
