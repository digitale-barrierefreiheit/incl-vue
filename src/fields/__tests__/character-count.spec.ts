/**
 * Checks how characters are counted and how the count is put into words.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { countCharactersLeft, describeCharactersLeft } from '../character-count.ts'

describe('countCharactersLeft', () => {
  it.each([
    ['', 80],
    ['Hallo', 75],
    ['Zwei\nZeilen', 69],
    ['Schön 🎉', 73],
    ['x'.repeat(80), 0],
    ['x'.repeat(92), -12],
  ])('counts what is left after %j', (text, left) => {
    expect(countCharactersLeft(text, 80)).toBe(left)
  })
})

describe('describeCharactersLeft', () => {
  it.each([
    [21, 'Noch 21 Zeichen'],
    [0, 'Noch 0 Zeichen'],
    [-12, '12 Zeichen zu viel'],
  ])('says for %i characters: %s', (left, words) => {
    expect(describeCharactersLeft(left)).toBe(words)
  })
})
