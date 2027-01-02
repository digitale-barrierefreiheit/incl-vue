/**
 * Tests of the sentences about a changed line.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { describeStep, PLAIN_LINE, type LineLook } from '../line-look.ts'

test.each<[Partial<LineLook>, Partial<LineLook>, string]>([
  [{ isBold: true }, {}, '„Fett“ ist wieder ausgeschaltet.'],
  [{}, { isItalic: true }, '„Kursiv“ ist wieder eingeschaltet.'],
  [{}, { kind: 'heading' }, '„Überschrift“ ist wieder eingeschaltet.'],
  [{ kind: 'list' }, {}, '„Liste“ ist wieder ausgeschaltet.'],
  [{ kind: 'list' }, { kind: 'heading' }, '„Überschrift“ ist wieder eingeschaltet.'],
])('between %j and %j', (before, now, sentence) => {
  expect(describeStep({ ...PLAIN_LINE, ...before }, { ...PLAIN_LINE, ...now })).toBe(sentence)
})
