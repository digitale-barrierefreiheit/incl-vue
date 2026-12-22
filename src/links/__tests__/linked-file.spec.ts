/**
 * Checks how links describe the files they lead to.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { describeFile } from '../linked-file.ts'

describe('describeFile', () => {
  it.each([
    [396_900, '(PDF, 388\u202FKB)'],
    [98_304, '(PDF, 96\u202FKB)'],
    [1, '(PDF, 1\u202FKB)'],
    [0, '(PDF, 1\u202FKB)'],
    [1_047_552, '(PDF, 1023\u202FKB)'],
    [1_048_575, '(PDF, 1,0\u202FMB)'],
    [1_048_576, '(PDF, 1,0\u202FMB)'],
    [6_710_886, '(PDF, 6,4\u202FMB)'],
    [2_147_483_648, '(PDF, 2048,0\u202FMB)'],
  ])('writes %i bytes as %s', (bytes, description) => {
    expect(describeFile({ format: 'PDF', bytes })).toBe(description)
  })

  it('names the format', () => {
    expect(describeFile({ format: 'SVG', bytes: 5_120 })).toBe('(SVG, 5\u202FKB)')
  })
})
