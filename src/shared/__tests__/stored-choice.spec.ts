/**
 * Checks that a choice lasts, and that nothing breaks where the browser keeps none.
 *
 * @module
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { readChoice, storeChoice } from '../stored-choice.ts'

describe('a stored choice', () => {
  beforeEach(() => localStorage.clear())

  it('lasts until people take it back', () => {
    expect(readChoice('farben')).toBeUndefined()
    storeChoice('farben', 'dunkel')
    expect(readChoice('farben')).toBe('dunkel')
    storeChoice('farben', undefined)
    expect(localStorage).toHaveLength(0)
    expect(readChoice('farben')).toBeUndefined()
  })

  it('is missing where the browser keeps nothing', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Access is denied.', 'SecurityError')
    })
    expect(() => storeChoice('farben', 'dunkel')).not.toThrow()
    expect(readChoice('farben')).toBeUndefined()
  })
})
