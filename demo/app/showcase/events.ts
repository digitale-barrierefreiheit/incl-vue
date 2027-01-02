/**
 * Invented events, which a website lists by their day.
 *
 * @module
 */

/**
 * Event at which people meet.
 */
export interface Event {
  /** Name that people read. */
  title: string
  /** When it begins. */
  start: string
  /** How long it takes, in words. */
  time: string
  /** Where it takes place. */
  place: string
  /** What people can expect. */
  text: string
}

/**
 * All events, with the next one first.
 */
export const EVENTS: [next: Event, second: Event, ...others: Event[]] = [
  {
    title: 'Websites mit der Tastatur bedienen',
    start: '2027-04-09T17:00+02:00',
    time: '17 bis 19\u00A0Uhr',
    place: 'Online',
    text: 'Ein Abend zum Ausprobieren, ohne Vorkenntnisse.',
  },
  {
    title: 'Offenes Treffen',
    start: '2027-04-24T10:00+02:00',
    time: '10 bis 13\u00A0Uhr',
    place: 'Bücherei Musterstadt',
    text: 'Lern den Verein kennen und bring deine Fragen mit.',
  },
]
