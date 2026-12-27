/**
 * Contents of the guide, which has more pages than a column has room for in one window.
 *
 * @module
 */

/**
 * Page of the guide.
 */
interface Topic {
  /** Last part of its path. */
  slug: string
  /** Title of the page. */
  title: string
}

/**
 * Pages of the guide that belong together.
 */
interface Chapter {
  /** Title of the chapter. */
  title: string
  /** Pages of the chapter. */
  topics: Topic[]
}

/**
 * All chapters of the guide.
 */
export const CHAPTERS: Chapter[] = [
  {
    title: 'Sehen',
    topics: [
      { slug: 'alternativtexte', title: 'Alternativtexte' },
      { slug: 'farben', title: 'Farben' },
      { slug: 'kontraste', title: 'Kontraste' },
      { slug: 'schriftgroesse', title: 'Schriftgröße' },
      { slug: 'vergroesserung', title: 'Vergrößerung' },
      { slug: 'screenreader', title: 'Screenreader' },
    ],
  },
  {
    title: 'Hören',
    topics: [
      { slug: 'untertitel', title: 'Untertitel' },
      { slug: 'transkripte', title: 'Transkripte' },
      { slug: 'gebaerdensprache', title: 'Gebärdensprache' },
    ],
  },
  {
    title: 'Verstehen',
    topics: [
      { slug: 'einfache-sprache', title: 'Einfache Sprache' },
      { slug: 'leichte-sprache', title: 'Leichte Sprache' },
      { slug: 'ueberschriften', title: 'Überschriften' },
      { slug: 'links', title: 'Links' },
      { slug: 'fehlermeldungen', title: 'Fehlermeldungen' },
      { slug: 'anleitungen', title: 'Anleitungen' },
      { slug: 'zeitlimits', title: 'Zeitlimits' },
      { slug: 'tabellen', title: 'Tabellen' },
      { slug: 'zahlen', title: 'Zahlen' },
      { slug: 'abkuerzungen', title: 'Abkürzungen' },
      { slug: 'fremdwoerter', title: 'Fremdwörter' },
      { slug: 'bilder', title: 'Bilder' },
    ],
  },
  {
    title: 'Bedienen',
    topics: [
      { slug: 'tastatur', title: 'Tastatur' },
      { slug: 'zielgroesse', title: 'Zielgröße' },
      { slug: 'sprachsteuerung', title: 'Sprachsteuerung' },
      { slug: 'gesten', title: 'Gesten' },
    ],
  },
]

/**
 * Page that takes a moment until it has its data.
 */
export const LATE_TOPIC = 'leichte-sprache'

/**
 * Finds a page of the guide.
 *
 * @param slug - Last part of its path, as the router gives it.
 * @returns The page, or `undefined` if there is none.
 */
export function findTopic(slug: unknown): Topic | undefined {
  return CHAPTERS.flatMap(({ topics }) => topics).find((topic) => topic.slug === slug)
}
