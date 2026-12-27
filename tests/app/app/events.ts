/**
 * Dates of the association, as people have saved them in the test app.
 *
 * @module
 */

/**
 * Date that people have saved.
 */
export interface SavedDate {
  /** Name of the date in the address. */
  id: string
  /** What takes place. */
  title: string
  /** What is different from the other dates now. */
  change?: string
}

/**
 * Dates of the test app.
 */
export const SAVED_DATES: SavedDate[] = [
  { id: 'reparatur-cafe', title: 'Reparatur-Café', change: 'Abgesagt' },
  { id: 'stammtisch', title: 'Stammtisch' },
  { id: 'schulung', title: 'Schulung für Ehrenamtliche', change: 'Ausgebucht' },
  { id: 'versammlung', title: 'Mitgliederversammlung' },
]
