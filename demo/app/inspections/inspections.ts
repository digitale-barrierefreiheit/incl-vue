/**
 * Inspections of the organisations: what somebody tests, and by when.
 *
 * @module
 */
import { TODAY } from '../dates/dates.ts'

/**
 * Test of a website, an app or a document for barriers.
 */
export interface Inspection {
  /** Name in the address. */
  slug: string
  /** Name that people read. */
  name: string
  /** What is tested. */
  kind: 'Website' | 'App' | 'Dokument'
  /** Address on the internet, if it has one. */
  address?: string
  /** Level of WCAG that counts. */
  level: 'AA' | 'AAA'
  /** Pages and tasks that are tested. */
  scope: string[]
  /** Who tests it, if somebody already does. */
  person?: string
  /** Last day for the test. */
  deadline: string
  /** How far it is. */
  state: 'Entwurf' | 'Geplant' | 'In Arbeit' | 'Abgeschlossen'
}

/**
 * State of an inspection as people see it.
 */
export interface ShownState {
  /** Name of the state. */
  words: string
  /** Look of its badge, if it has one. */
  badge?: 'quiet' | 'warning' | 'success'
}

/**
 * Badges of the states. What is usual has none.
 */
const BADGES: Record<Inspection['state'], ShownState['badge']> = {
  Entwurf: 'quiet',
  Geplant: 'quiet',
  'In Arbeit': undefined,
  Abgeschlossen: 'success',
}

/**
 * Inspections by the address of their organisation.
 */
export const INSPECTIONS: Record<string, Inspection[]> = {
  buecherei: [
    {
      slug: 'website',
      name: 'Website der Bücherei',
      kind: 'Website',
      address: 'www.example.org',
      level: 'AA',
      scope: ['Startseite', 'Termine', 'Ausweis verlängern'],
      person: 'Kim Beispiel',
      deadline: '2027-04-02',
      state: 'In Arbeit',
    },
    {
      slug: 'ausleihe',
      name: 'App für die Ausleihe',
      kind: 'App',
      level: 'AA',
      scope: ['Ausleihen', 'Verlängern', 'Vormerken'],
      person: 'Alex Muster',
      deadline: '2027-04-16',
      state: 'In Arbeit',
    },
    {
      slug: 'ausweis',
      name: 'Formular für den Ausweis',
      kind: 'Website',
      address: 'www.example.org/ausweis',
      level: 'AA',
      scope: ['Ausweis beantragen'],
      person: 'Kim Beispiel',
      deadline: '2027-04-30',
      state: 'In Arbeit',
    },
    {
      slug: 'heft',
      name: 'Veranstaltungsheft als PDF',
      kind: 'Dokument',
      level: 'AA',
      scope: ['Alle 24 Seiten'],
      deadline: '2027-05-14',
      state: 'Entwurf',
    },
    {
      slug: 'katalog',
      name: 'Katalog',
      kind: 'Website',
      address: 'katalog.example.org',
      level: 'AAA',
      scope: ['Suche', 'Ergebnisse', 'Ein Buch'],
      person: 'Alex Muster',
      deadline: '2027-03-12',
      state: 'Abgeschlossen',
    },
  ],
  volkshochschule: [
    {
      slug: 'kurse',
      name: 'Kursprogramm im Netz',
      kind: 'Website',
      address: 'kurse.example.org',
      level: 'AA',
      scope: ['Kurs suchen', 'Kurs buchen'],
      person: 'Kim Beispiel',
      deadline: '2027-05-07',
      state: 'In Arbeit',
    },
    {
      slug: 'programmheft',
      name: 'Programmheft für den Herbst',
      kind: 'Dokument',
      level: 'AA',
      scope: ['Alle 96 Seiten'],
      deadline: '2027-06-11',
      state: 'Geplant',
    },
  ],
}

/**
 * Tells whether an inspection should be finished already.
 *
 * @param inspection - Inspection.
 * @returns Whether its deadline has passed and it still goes on.
 */
export function isOverdue({ deadline, state }: Inspection): boolean {
  return state !== 'Abgeschlossen' && deadline < TODAY
}

/**
 * Finds the inspections that people have to finish next.
 *
 * @param inspections - Inspections in any order.
 * @returns Those whose deadlines are still to come, the next one first.
 */
export function findUpcoming(inspections: Inspection[]): Inspection[] {
  return inspections
    .filter((inspection) => inspection.state !== 'Abgeschlossen' && !isOverdue(inspection))
    .toSorted((one, other) => one.deadline.localeCompare(other.deadline))
}

/**
 * Describes how far an inspection is.
 *
 * @param inspection - Inspection.
 * @returns The words, with a badge where people should notice them.
 */
export function describeState(inspection: Inspection): ShownState {
  if (isOverdue(inspection)) return { words: 'Überfällig', badge: 'warning' }
  return { words: inspection.state, badge: BADGES[inspection.state] }
}

/**
 * Finds inspections by a part of their names.
 *
 * @param inspections - Inspections to look through.
 * @param words - What somebody searches for.
 * @returns The inspections whose names hold the words, all of them without any words.
 */
export function findMatches(inspections: Inspection[], words: string): Inspection[] {
  const part = words.trim().toLocaleLowerCase('de')
  return inspections.filter(({ name }) => name.toLocaleLowerCase('de').includes(part))
}
