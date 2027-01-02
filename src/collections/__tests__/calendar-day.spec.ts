/**
 * Checks how a day is written in words.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { describeDay } from '../calendar-day.ts'

describe('a day in words', () => {
  it('has its number, its month and its weekday, each on its own, and all together', () => {
    expect(describeDay('2027-04-24T10:00+02:00', 'de')).toEqual({
      whole: 'Samstag, 24. April',
      number: '24.',
      month: 'April',
      weekday: 'Samstag',
    })
  })

  it.each(['2027-04-24', '2027-04-24T00:30+14:00', '2027-04-24T23:30-11:00'])(
    'is the one that people read in %s, wherever they are',
    (date) => {
      expect(describeDay(date, 'de')?.whole).toBe('Samstag, 24. April')
    },
  )

  it('stands in the language of the page', () => {
    expect(describeDay('2027-04-24', 'en')).toEqual({
      whole: 'Saturday, April 24',
      number: '24',
      month: 'April',
      weekday: 'Saturday',
    })
  })

  it.each(['', 'bald', '24.4.2027', '2027-13-01'])('cannot be read from „%s“', (date) => {
    expect(describeDay(date, 'de')).toBeUndefined()
  })
})
