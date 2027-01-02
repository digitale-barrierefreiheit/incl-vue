/**
 * Defects that inspections have found: barriers that keep people from using something.
 *
 * @module
 */

/**
 * How much a defect matters, from a small nuisance to a barrier that stops people.
 */
export const SEVERITIES = ['Niedrig', 'Mittel', 'Hoch'] as const

/**
 * Barrier in something that was inspected.
 */
export interface Defect {
  /** Name in the address. */
  slug: string
  /** Name that people read. */
  name: string
  /** Address of the inspection that has found it. */
  inspection: string
  /** Number of the success criterion that it does not meet. */
  criterion: string
  /** How much it matters. */
  severity: (typeof SEVERITIES)[number]
  /** Day on which it was entered. */
  found: string
  /** What is wrong, and for whom. */
  problem: string
  /** What helps. */
  remedy: string
}

/**
 * What people have changed about the defects of an organisation since they opened the app.
 */
export interface DefectChanges {
  /** Defects that they have entered. */
  added: Defect[]
  /** Addresses of those that are fixed. */
  fixedSlugs: string[]
  /** Addresses of those that they have deleted. */
  deletedSlugs: string[]
}

/**
 * What people look for in a list of defects.
 */
export interface DefectFilters {
  /** Part of the name or of the criterion. */
  words: string
  /** How much the defects matter, empty for all of them. */
  severities: string[]
}

/**
 * Nothing has changed yet.
 */
export const NO_CHANGES: DefectChanges = { added: [], fixedSlugs: [], deletedSlugs: [] }

/**
 * How many defects were fixed before people opened the app, by the address of the organisation.
 */
export const FIXED_EARLIER: Record<string, number> = { buecherei: 31, volkshochschule: 6 }

/**
 * Open defects by the address of their organisation.
 */
export const DEFECTS: Record<string, Defect[]> = {
  buecherei: [
    {
      slug: 'suchfeld',
      name: 'Suchfeld ohne Beschriftung',
      inspection: 'website',
      criterion: '3.3.2',
      severity: 'Mittel',
      found: '2027-03-03',
      problem:
        'Screenreader sagen nur „Eingabefeld“. Niemand erfährt, dass man hier das ganze Angebot durchsuchen kann.',
      remedy: 'Setz ein sichtbares Wort über das Feld und verbinde beide mit einem „label“.',
    },
    {
      slug: 'menue',
      name: 'Fokus im Menü nicht zu sehen',
      inspection: 'website',
      criterion: '2.4.7',
      severity: 'Hoch',
      found: '2027-03-03',
      problem:
        'Wer das Menü mit der Tastatur bedient, sieht nicht, bei welchem Eintrag der Fokus gerade steht.',
      remedy: 'Zeig um diesen Eintrag einen Rahmen, der sich gut vom Hintergrund abhebt.',
    },
    {
      slug: 'oeffnungszeiten',
      name: 'Öffnungszeiten nur als Bild',
      inspection: 'website',
      criterion: '1.1.1',
      severity: 'Hoch',
      found: '2027-03-04',
      problem:
        'Die Zeiten stehen auf einem Foto vom Aushang. Screenreader lesen davon nichts vor, und vergrößert ist die Schrift unscharf.',
      remedy: 'Schreib die Zeiten als Text auf die Seite.',
    },
    {
      slug: 'grauer-text',
      name: 'Grauer Text mit zu wenig Kontrast',
      inspection: 'website',
      criterion: '1.4.3',
      severity: 'Niedrig',
      found: '2027-03-04',
      problem:
        'Die Sätze unter den Bildern haben einen Kontrast von 4,1\u202F:\u202F1. Nötig sind 4,5\u202F:\u202F1.',
      remedy: 'Nimm für diese Sätze ein dunkleres Grau.',
    },
    {
      slug: 'kalender',
      name: 'Kalender nur mit der Maus bedienbar',
      inspection: 'website',
      criterion: '2.1.1',
      severity: 'Hoch',
      found: '2027-03-08',
      problem:
        'Die Tage im Kalender lassen sich nur anklicken. Mit der Tastatur kommt niemand zu den Veranstaltungen.',
      remedy: 'Mach aus jedem Tag mit Veranstaltungen einen Link.',
    },
    {
      slug: 'ueberschriften',
      name: 'Überschriften nur an der Schrift erkennbar',
      inspection: 'website',
      criterion: '1.3.1',
      severity: 'Mittel',
      found: '2027-03-08',
      problem:
        'Die Überschriften sind nur fett geschrieben. Wer mit einem Screenreader von Überschrift zu Überschrift springt, findet keine.',
      remedy: 'Zeichne sie im HTML als Überschriften aus.',
    },
    {
      slug: 'video',
      name: 'Video ohne Untertitel',
      inspection: 'website',
      criterion: '1.2.2',
      severity: 'Hoch',
      found: '2027-03-11',
      problem: 'Im Video zur Ausleihe spricht jemand, aber es gibt keine Untertitel.',
      remedy: 'Ergänze Untertitel, die auch wichtige Geräusche nennen.',
    },
    {
      slug: 'verlaengern',
      name: 'Button zum Verlängern ohne Namen',
      inspection: 'ausleihe',
      criterion: '4.1.2',
      severity: 'Hoch',
      found: '2027-03-15',
      problem:
        'Der Button zeigt nur einen Kreis mit einem Pfeil. Screenreader sagen „Taste“ und sonst nichts.',
      remedy: 'Gib dem Button den Namen „Ausleihe verlängern“.',
    },
    {
      slug: 'verlaengert',
      name: '„Verlängert“ wird nicht vorgelesen',
      inspection: 'ausleihe',
      criterion: '4.1.3',
      severity: 'Mittel',
      found: '2027-03-15',
      problem:
        'Nach dem Verlängern erscheint am Rand eine Meldung. Screenreader lesen sie nicht vor.',
      remedy: 'Melde auch dem Screenreader, dass es geklappt hat.',
    },
    {
      slug: 'app-nur-hochformat',
      name: 'App nur im Hochformat',
      inspection: 'ausleihe',
      criterion: '1.3.4',
      severity: 'Mittel',
      found: '2027-03-16',
      problem:
        'Dreht jemand das Gerät, dreht sich die App nicht mit. Ist ein Tablet quer am Rollstuhl befestigt, steht alles auf der Seite.',
      remedy: 'Lass die App in beiden Richtungen funktionieren.',
    },
    {
      slug: 'kleine-buttons',
      name: 'Buttons klein und dicht beieinander',
      inspection: 'ausleihe',
      criterion: '2.5.8',
      severity: 'Mittel',
      found: '2027-03-18',
      problem:
        '„Verlängern“ und „Zurückgeben“ sind 18\u202Fpx hoch und stoßen aneinander. Mit zitternder Hand trifft man leicht den falschen.',
      remedy: 'Mach beide Buttons mindestens 24\u202Fpx hoch, besser 44\u202Fpx.',
    },
    {
      slug: 'rote-felder',
      name: 'Fehler nur an der Farbe erkennbar',
      inspection: 'ausweis',
      criterion: '1.4.1',
      severity: 'Hoch',
      found: '2027-03-22',
      problem: 'Fehlt eine Angabe, wird der Rahmen des Felds rot. Mehr sagt das Formular nicht.',
      remedy: 'Schreib über das Feld, was fehlt.',
    },
  ],
  volkshochschule: [
    {
      slug: 'filter',
      name: 'Filter springt nach jeder Auswahl',
      inspection: 'kurse',
      criterion: '3.2.2',
      severity: 'Mittel',
      found: '2027-03-23',
      problem:
        'Wählt man im Filter einen Ort, lädt die Seite sofort neu, und der Fokus steht wieder ganz oben.',
      remedy: 'Ändere die Liste erst nach einem Klick auf „Filter anwenden“.',
    },
    {
      slug: 'zeitlimit',
      name: 'Buchung bricht nach fünf Minuten ab',
      inspection: 'kurse',
      criterion: '2.2.1',
      severity: 'Hoch',
      found: '2027-03-24',
      problem: 'Wer für das Formular länger als fünf Minuten braucht, verliert alle Angaben.',
      remedy: 'Frag rechtzeitig, ob jemand mehr Zeit braucht.',
    },
  ],
}

/**
 * Compares two words as a German dictionary does, and numbers in them by their value.
 */
const { compare } = new Intl.Collator('de', { numeric: true })

/**
 * Values by which a list can be sorted, by the names of its columns.
 */
const SORT_VALUES: Record<string, (defect: Defect) => string> = {
  name: ({ name }) => name.replace(/^„/, ''),
  schwere: ({ severity }) => String(SEVERITIES.indexOf(severity)),
  kriterium: ({ criterion }) => criterion,
  gefunden: ({ found }) => found,
}

/**
 * Brings defects up to date.
 *
 * @param defects - Defects as they were when the app was opened.
 * @param changes - What people have changed since then.
 * @returns All defects that nobody has deleted, with the new ones first.
 */
export function applyChanges(defects: Defect[], { added, deletedSlugs }: DefectChanges): Defect[] {
  return [...added, ...defects].filter(({ slug }) => !deletedSlugs.includes(slug))
}

/**
 * Finds the defects that people look for.
 *
 * @param defects - Defects to look through.
 * @param filters - What people look for.
 * @returns The defects that fit all filters.
 */
export function findDefects(defects: Defect[], filters: DefectFilters): Defect[] {
  const part = filters.words.trim().toLocaleLowerCase('de')
  return defects.filter(
    ({ name, criterion, severity }) =>
      `${criterion} ${name}`.toLocaleLowerCase('de').includes(part) &&
      (filters.severities.length === 0 || filters.severities.includes(severity)),
  )
}

/**
 * Sorts defects.
 *
 * @param defects - Defects in any order.
 * @param order - Name of a column and the direction, such as `gefunden-absteigend`.
 * @returns The defects in this order. Equal ones keep theirs.
 */
export function sortDefects(defects: Defect[], order: string): Defect[] {
  const [column, direction] = order.split('-')
  const valueOf = SORT_VALUES[column!] ?? SORT_VALUES.gefunden!
  const sign = direction === 'absteigend' ? -1 : 1
  return defects.toSorted((one, other) => sign * compare(valueOf(one), valueOf(other)))
}

/**
 * Says how many defects there are.
 *
 * @param count - Number of defects.
 * @returns Number and word, which stay on one line.
 */
export function countDefects(count: number): string {
  return count === 1 ? '1 Mangel' : `${count}\u00A0Mängel`
}
