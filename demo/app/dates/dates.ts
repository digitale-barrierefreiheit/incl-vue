/**
 * Dates as people write and read them in German.
 *
 * @module
 */

/**
 * The day on which the invented app stands still, so that nothing in it gets old.
 */
export const TODAY = '2027-04-06'

/**
 * Writes the month as a word.
 */
const WRITTEN_DATE = new Intl.DateTimeFormat('de', { dateStyle: 'long', timeZone: 'UTC' })

/**
 * Day, month and year as people type them, such as `30.4.2027`.
 */
const TYPED_DATE = /^\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\s*$/

/**
 * Writes a date for people.
 *
 * @param date - Date such as `2027-04-02`.
 * @returns The date in words, whose parts stay on one line.
 */
export function writeDate(date: string): string {
  return WRITTEN_DATE.format(new Date(date)).replaceAll(' ', '\u00A0')
}

/**
 * Reads a date that somebody has typed.
 *
 * @param words - What they have typed.
 * @returns The date, such as `2027-04-30`, or nothing if there is no such day.
 */
export function readDate(words: string): string | undefined {
  const [, day = '', month = '', year = ''] = TYPED_DATE.exec(words) ?? []
  const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  const time = Date.parse(date)
  if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== date) return undefined
  return date
}
