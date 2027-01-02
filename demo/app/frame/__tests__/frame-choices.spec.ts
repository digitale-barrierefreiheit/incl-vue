/**
 * Tests what the demo remembers about its frame.
 *
 * @module
 */
import { expect, test } from 'vitest'
import { readChoices, USUAL_CHOICES, writeChoices } from '../frame-choices.ts'

test('reads what it has written', () => {
  const choices = { variant: 'one-column', tenantInColumn: true, testEnvironment: true } as const
  expect(readChoices(writeChoices(choices))).toEqual(choices)
})

test.each([null, '', 'plain', '7', 'null', '{"variant":"round"}'])(
  'begins with the usual frame if %j is stored',
  (stored) => {
    expect(readChoices(stored)).toEqual(USUAL_CHOICES)
  },
)

test('keeps what it can read of an older version of the demo', () => {
  expect(readChoices('{"variant":"emphasis","width":80}')).toEqual({
    ...USUAL_CHOICES,
    variant: 'emphasis',
  })
})
