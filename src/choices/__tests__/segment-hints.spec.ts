/**
 * Checks how the hints of a segmented button and its segments get their ids.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { identifyHints } from '../segment-hints.ts'

describe('identifyHints', () => {
  it('gives every hint an id of its own, in the order of the hints', () => {
    expect([...identifyHints(['Es lädt.', 'Es fehlt.'], 'ansicht')]).toEqual([
      ['Es lädt.', 'ansicht-hint-0'],
      ['Es fehlt.', 'ansicht-hint-1'],
    ])
  })

  it('names a reason once that several segments share', () => {
    expect([...identifyHints(['Es lädt.', 'Es lädt.'], 'ansicht').keys()]).toEqual(['Es lädt.'])
  })

  it('leaves out segments without a hint', () => {
    expect(identifyHints([undefined, ''], 'ansicht').size).toBe(0)
  })
})
