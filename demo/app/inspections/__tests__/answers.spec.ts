/**
 * Tests of the answers about a new inspection.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import {
  findDeadlineErrors,
  findScopeErrors,
  findSubjectErrors,
  NO_ANSWERS,
  NOBODY_YET,
  toInspection,
} from '../answers.ts'

/**
 * Answers in which everything is right.
 */
const ANSWERS = {
  name: ' Website zum Ferienprogramm ',
  kind: 'Website',
  address: ' www.example.org/ferien ',
  level: 'AA',
  scope: 'Startseite\n\n Kind anmelden \n',
  person: 'Alex Muster',
  deadline: '28.5.2027',
}

describe('answers about a new inspection', () => {
  it('have no errors if everything is right', () => {
    expect(findSubjectErrors(ANSWERS)).toEqual({})
    expect(findScopeErrors(ANSWERS)).toEqual({})
    expect(findDeadlineErrors(ANSWERS)).toEqual({})
  })

  it('say what is missing', () => {
    expect(findSubjectErrors(NO_ANSWERS)).toEqual({
      name: 'Gib der Prüfung einen Namen.',
      art: 'Wähle aus, was geprüft wird.',
    })
    expect(findScopeErrors(NO_ANSWERS)).toEqual({
      anforderungen: 'Wähle aus, welche Anforderungen gelten.',
      umfang: 'Nenne mindestens eine Seite oder einen Ablauf.',
    })
    expect(findDeadlineErrors(NO_ANSWERS)).toEqual({
      person: 'Wähle aus, wer prüft.',
      frist: 'Gib die Frist als Datum ein, etwa 30.4.2027.',
    })
  })

  it('need a deadline that is still to come', () => {
    expect(findDeadlineErrors({ ...ANSWERS, deadline: '5.4.2027' }).frist).toBe(
      'Diese Frist ist schon vorbei. In der Demo ist heute der 6.\u00A0April\u00A02027.',
    )
    expect(findDeadlineErrors({ ...ANSWERS, deadline: '6.4.2027' })).toEqual({})
  })
})

describe('a new inspection', () => {
  it('takes over the answers', () => {
    expect(toInspection(ANSWERS, [])).toEqual({
      slug: 'website-zum-ferienprogramm',
      name: 'Website zum Ferienprogramm',
      kind: 'Website',
      address: 'www.example.org/ferien',
      level: 'AA',
      scope: ['Startseite', 'Kind anmelden'],
      person: 'Alex Muster',
      deadline: '2027-05-28',
      state: 'Geplant',
    })
  })

  it('leaves out what nobody knows yet', () => {
    const inspection = toInspection({ ...ANSWERS, address: ' ', person: NOBODY_YET }, [])
    expect(inspection.address).toBeUndefined()
    expect(inspection.person).toBeUndefined()
  })
})
