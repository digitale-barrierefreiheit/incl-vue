/**
 * Checks how references to several elements are written.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { referTo } from '../references.ts'

describe('referTo', () => {
  it('joins the ids in their order', () => {
    expect(referTo('hint', 'error')).toBe('hint error')
  })

  it('leaves out missing ids', () => {
    expect(referTo(undefined, 'error', false, '')).toBe('error')
  })

  it('refers to nothing without an id', () => {
    expect(referTo(undefined, false)).toBeUndefined()
  })
})
