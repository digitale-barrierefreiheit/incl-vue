/**
 * Checks what the rules for a new password say about one.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { checkRules, describeProgress, type DbfPasswordRule } from '../password-rules.ts'

/**
 * Rules of a system that wants enough characters and takes no umlauts.
 */
const RULES: DbfPasswordRule[] = [
  { text: 'mindestens 8 Zeichen', least: 8, count: (password) => password.length },
  {
    text: 'bei Buchstaben nur A bis Z',
    count: (password) => Number(password !== '' && !/[äöüß]/.test(password)),
  },
]

describe('checkRules', () => {
  it('tells how much a password has of everything, and whether that is enough', () => {
    expect(checkRules(RULES, 'grüner Tee')).toEqual([
      { ...RULES[0], amount: 10, isMet: true },
      { ...RULES[1], amount: 0, isMet: false },
    ])
  })

  it('needs exactly as much as a rule says, and one without a number', () => {
    expect(checkRules(RULES, 'Regen 7').map(({ isMet }) => isMet)).toEqual([false, true])
    expect(checkRules(RULES, 'Regen 77').map(({ isMet }) => isMet)).toEqual([true, true])
  })
})

describe('describeProgress', () => {
  it('names what is missing, and numbers only for rules that have one', () => {
    expect(describeProgress(checkRules(RULES, 'ä'))).toBe(
      'Noch nicht erfüllt: bisher 1, nötig mindestens 8 Zeichen; bei Buchstaben nur A bis Z.',
    )
  })

  it('says when nothing is missing any more', () => {
    expect(describeProgress(checkRules(RULES, 'Regen Tasse'))).toBe(
      'Dein Passwort erfüllt alle Regeln.',
    )
  })
})
