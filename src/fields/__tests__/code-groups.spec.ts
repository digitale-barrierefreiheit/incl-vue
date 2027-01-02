/**
 * Checks how a code stands in groups of digits, and what an app gets of it.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { countCharacters, readCode, showGroups } from '../code-groups.ts'

describe('a code in groups', () => {
  it.each([
    ['482173901156', 4, '4821 7390 1156'],
    ['482173', 3, '482 173'],
    ['4821-7390.1156', 4, '4821 7390 1156'],
    ['48 21 73/90 11 56 ', 4, '4821 7390 1156'],
    ['4821\u00a07390\u202f1156', 4, '4821 7390 1156'],
    ['48217', 4, '4821 7'],
    ['', 4, ''],
  ])('shows „%s“ in groups of %i as „%s“', (text, groupSize, groups) => {
    expect(showGroups(text, groupSize)).toBe(groups)
  })

  it.each(['4821 7390 115O', '4B21-7390', 'Dein Code: 4821'])(
    'leaves „%s“ as it is, because that holds more than digits',
    (text) => {
      expect(showGroups(text, 4)).toBe(text)
    },
  )

  it.each([
    ['4821 7390 1156', '482173901156'],
    ['4821-7390.1156/', '482173901156'],
    ['4821–7390', '48217390'],
    ['4821 7390 115O', '48217390115O'],
  ])('gives an app „%s“ as „%s“', (text, code) => {
    expect(readCode(text)).toBe(code)
  })

  it.each([
    [6, 3, 7],
    [8, 4, 9],
    [12, 4, 14],
    [16, 4, 19],
    [5, 4, 6],
  ])(
    'has %i digits in groups of %i, which take the room of %i characters',
    (digits, groupSize, size) => {
      expect(countCharacters(digits, groupSize)).toBe(size)
    },
  )
})
