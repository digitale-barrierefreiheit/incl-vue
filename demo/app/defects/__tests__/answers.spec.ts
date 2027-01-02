/**
 * Tests of the answers about a new defect.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { findDefectErrors, toDefect } from '../answers.ts'

/**
 * Answers in which everything is right.
 */
const ANSWERS = {
  inspection: 'website',
  name: ' Karte ohne Alternative ',
  criterion: '1.1.1',
  severity: 'Mittel',
  problem: ' Die Adresse steht nur in der Karte. ',
  remedy: '',
}

test('complete answers have no errors', () => {
  expect(findDefectErrors(ANSWERS)).toEqual({})
})

test('says what is missing, in the order of the questions', () => {
  const empty = { inspection: '', name: ' ', criterion: '', severity: '', problem: '', remedy: '' }
  expect(Object.keys(findDefectErrors(empty))).toEqual([
    'pruefung',
    'name',
    'kriterium',
    'schwere',
    'problem',
  ])
})

test('complete answers become a defect of today', () => {
  expect(toDefect(ANSWERS, ['karte-ohne-alternative'])).toEqual({
    slug: 'karte-ohne-alternative-2',
    name: 'Karte ohne Alternative',
    inspection: 'website',
    criterion: '1.1.1',
    severity: 'Mittel',
    found: '2027-04-06',
    problem: 'Die Adresse steht nur in der Karte.',
    remedy: '',
  })
})
