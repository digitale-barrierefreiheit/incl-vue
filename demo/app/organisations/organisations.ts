/**
 * Organisations for which Kim Beispiel works in the invented app.
 *
 * @module
 */

/**
 * Organisation with data of its own.
 */
export interface Organisation {
  /** Name in the address. */
  slug: string
  /** Name that people read. */
  name: string
  /** What Kim does there. */
  role: 'Verwaltung' | 'Prüfung' | 'Nur Lesen'
  /** When Kim has opened it last. */
  lastOpened: string
}

/**
 * All organisations. The one that Kim has opened last stands first.
 */
export const ORGANISATIONS: Organisation[] = [
  {
    slug: 'buecherei',
    name: 'Bücherei Musterstadt',
    role: 'Verwaltung',
    lastOpened: 'Heute, 9:12\u00A0Uhr',
  },
  {
    slug: 'volkshochschule',
    name: 'Volkshochschule am Park',
    role: 'Prüfung',
    lastOpened: '24.\u00A0März\u00A02027',
  },
  {
    slug: 'musikschule',
    name: 'Musikschule Musterstadt',
    role: 'Nur Lesen',
    lastOpened: '11.\u00A0Februar\u00A02027',
  },
]

/**
 * Tells whether Kim may enter and change something in an organisation.
 *
 * @param organisation - The organisation.
 * @returns Whether Kim may do more than read.
 */
export function mayWrite({ role }: Organisation): boolean {
  return role !== 'Nur Lesen'
}

/**
 * Finds the organisation that an address names.
 *
 * @param slug - Part of the address.
 * @returns The organisation, if there is one with this name.
 */
export function findOrganisation(slug: unknown): Organisation | undefined {
  return ORGANISATIONS.find((organisation) => organisation.slug === slug)
}
