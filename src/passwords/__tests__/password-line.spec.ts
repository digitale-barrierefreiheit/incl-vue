/**
 * Checks that the password fields of a page do not speak at the same time.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent } from 'vue'
import type { SpokenLine } from '../../shared/spoken-line.ts'
import { usePasswordLine } from '../password-line.ts'

/**
 * Gives a line to a field of its own.
 *
 * @returns The line.
 */
function createLine(): SpokenLine {
  let line: SpokenLine
  mount(
    defineComponent(() => {
      line = usePasswordLine()
      return () => null
    }),
  )
  return line!
}

describe('usePasswordLine', () => {
  beforeEach(() => void vi.useFakeTimers())

  it('says a sentence a moment later', () => {
    const line = createLine()
    line.say('Dein Passwort ist jetzt zu sehen.')
    expect(line.words.value).toBe('')
    vi.advanceTimersByTime(150)
    expect(line.words.value).toBe('Dein Passwort ist jetzt zu sehen.')
  })

  it('falls silent at once when another field says something', () => {
    const [line, otherLine] = [createLine(), createLine()]
    line.say('Dein Passwort ist jetzt zu sehen.')
    vi.advanceTimersByTime(150)
    otherLine.say('Dein Passwort ist jetzt verborgen.')
    expect(line.words.value).toBe('')
    vi.advanceTimersByTime(150)
    expect(otherLine.words.value).toBe('Dein Passwort ist jetzt verborgen.')
  })
})
