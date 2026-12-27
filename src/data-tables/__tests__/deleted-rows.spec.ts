/**
 * Checks where the notices about deleted rows stand while people go on deleting, sorting and taking rows back.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { followRows, listTableRows, raiseDeletions, type Deletion } from '../deleted-rows.ts'

/**
 * Creates records.
 *
 * @param ids - Their ids, one letter each.
 * @returns The records.
 */
function createRecords(ids: string) {
  return [...ids].map((id) => ({ id }))
}

/**
 * Describes the rows of a table: a letter for every record, and the letters of deleted ones in brackets where
 * their notice stands.
 *
 * @param ids - Ids of the records that are left.
 * @param deletions - What has been deleted.
 * @returns The rows in their order.
 */
function describeRows(ids: string, deletions: Deletion[]): string {
  return listTableRows(createRecords(ids), deletions)
    .map((row) => (row.deletion ? `(${row.deletion.ids.join('')})` : row.record.id))
    .join('')
}

/**
 * Deletes records or takes them back.
 *
 * @param before - Ids of the records before.
 * @param after - Ids of the records afterwards.
 * @param deletions - What has been deleted until then.
 * @param deletedIds - Ids of the records that people have deleted now.
 * @returns What has been deleted.
 */
function change(
  before: string,
  after: string,
  deletions: Deletion[],
  deletedIds: string,
): Deletion[] {
  const rows = listTableRows(createRecords(before), deletions)
  return followRows(rows, createRecords(after), [...deletedIds])
}

describe('the rows of a table', () => {
  it('are its records as long as nobody deletes any', () => {
    expect(describeRows('abc', [])).toBe('abc')
  })

  it('hold one notice in the place of the first deleted record', () => {
    const deletions = change('abcde', 'ace', [], 'bd')
    expect(describeRows('ace', deletions)).toBe('a(bd)ce')
  })

  it('hold the notice at the beginning and at the end, too', () => {
    expect(describeRows('bc', change('abc', 'bc', [], 'a'))).toBe('(a)bc')
    expect(describeRows('ab', change('abc', 'ab', [], 'c'))).toBe('ab(c)')
    expect(describeRows('', change('ab', '', [], 'ab'))).toBe('(ab)')
  })

  it('hold no notice for records that are gone for another reason', () => {
    expect(change('abc', 'ac', [], '')).toEqual([])
    expect(change('abc', 'c', [], 'a').map(({ ids }) => ids)).toEqual([['a']])
  })

  it('hold a notice of its own for every deletion, each in its place', () => {
    const first = change('abcde', 'abde', [], 'c')
    const second = change('abde', 'bde', first, 'a')
    expect(describeRows('bde', second)).toBe('(a)b(c)de')
    const third = change('bde', 'de', second, 'b')
    expect(describeRows('de', third)).toBe('(a)(b)(c)de')
    const fourth = change('de', 'e', third, 'd')
    expect(describeRows('e', fourth)).toBe('(a)(b)(c)(d)e')
  })

  it('lose a notice as soon as its records are back', () => {
    const first = change('abcde', 'acd', [], 'be')
    const second = change('acd', 'ad', first, 'c')
    expect(describeRows('ad', second)).toBe('a(be)(c)d')
    const restored = change('ad', 'abde', second, '')
    expect(describeRows('abde', restored)).toBe('a(c)bde')
  })

  it('keep the notice in its place while other records come and go', () => {
    const deletions = change('abcd', 'acd', [], 'b')
    expect(describeRows('acxd', change('acd', 'acxd', deletions, ''))).toBe('a(b)cxd')
    expect(describeRows('cd', change('acd', 'cd', deletions, ''))).toBe('(b)cd')
  })

  it('stand below all notices after people have sorted', () => {
    const first = change('abcde', 'abde', [], 'c')
    const second = change('abde', 'abd', first, 'e')
    expect(describeRows('dba', raiseDeletions(second))).toBe('(c)(e)dba')
  })
})
