/**
 * Day of an event, as a list of events writes it.
 *
 * @module
 */

/**
 * Words for a day.
 */
export interface CalendarDay {
  /** Everything in one piece, such as „Samstag, 24. April“. */
  whole: string
  /** Number of the day in its month, such as „24.“. */
  number: string
  /** Name of the month. */
  month: string
  /** Name of the weekday. */
  weekday: string
}

/**
 * Year, month and day at the start of a date.
 */
const DAY = /^\d{4}-\d{2}-\d{2}/

/**
 * Writes the day of a date in words. It is the day that stands in the date, not that of the device, which may be in
 * another time zone.
 *
 * @param date - Date as the `datetime` of a `<time>` names it.
 * @param language - Language of the words.
 * @returns The words, or `undefined` for a date that does not begin with a day.
 */
export function describeDay(date: string, language: string): CalendarDay | undefined {
  const day = new Date(`${DAY.exec(date)?.[0]}T00:00Z`)
  if (Number.isNaN(day.valueOf())) return undefined

  const format = new Intl.DateTimeFormat(language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  })
  const parts = Object.fromEntries(
    format.formatToParts(day).map(({ type, value }) => [type, value]),
  )
  const whole = format.format(day)
  const period = whole.includes(`${parts.day}.`) ? '.' : ''
  return {
    whole,
    number: `${parts.day}${period}`,
    month: parts.month!,
    weekday: parts.weekday!,
  }
}
