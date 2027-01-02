/**
 * Reports about inspections, which people write for those who have to fix the defects.
 *
 * @module
 */
import { TODAY } from '../dates/dates.ts'
import type { Inspection } from '../inspections/inspections.ts'

/**
 * Report about an inspection at a certain time.
 */
export interface Report {
  /** Name in the address. */
  slug: string
  /** Name that people read. */
  name: string
  /** Address of the inspection that it is about. */
  inspection: string
  /** Day on which somebody has made it. */
  created: string
  /** How many defects were open on that day. */
  defectCount: number
  /** Summary in HTML, as the editor writes it. */
  summary: string
}

/**
 * Reports by the address of their organisation, the newest one first.
 */
export const REPORTS: Record<string, Report[]> = {
  buecherei: [
    {
      slug: 'ausleihe-maerz',
      name: 'App für die Ausleihe, Zwischenstand',
      inspection: 'ausleihe',
      created: '2027-03-19',
      defectCount: 4,
      summary:
        '<p>Mit der App kann man <strong>noch nicht ohne Hilfe</strong> verlängern, wenn man einen Screenreader benutzt.</p><h3>Was zuerst zählt</h3><ul><li><p>Der Button zum Verlängern braucht einen Namen.</p></li><li><p>Die App soll sagen, dass das Verlängern geklappt hat.</p></li></ul><p>Alles andere stört, hält aber niemanden auf.</p>',
    },
    {
      slug: 'katalog',
      name: 'Katalog, Abschluss',
      inspection: 'katalog',
      created: '2027-03-12',
      defectCount: 0,
      summary:
        '<p>Der Katalog erfüllt alle Anforderungen der Stufe AAA. Danke an alle, die daran gearbeitet haben!</p>',
    },
  ],
}

/**
 * Makes an empty report about an inspection.
 *
 * @param inspection - The inspection.
 * @param defectCount - How many of its defects are open.
 * @param takenSlugs - Addresses that other reports have already.
 * @returns The report of today.
 */
export function makeReport(
  { slug, name }: Inspection,
  defectCount: number,
  takenSlugs: string[],
): Report {
  const ownSlugs = takenSlugs.filter((taken) => taken.startsWith(slug))
  return {
    slug: ownSlugs.length > 0 ? `${slug}-${ownSlugs.length + 1}` : slug,
    name: `${name}, Zwischenstand`,
    inspection: slug,
    created: TODAY,
    defectCount,
    summary: '',
  }
}
