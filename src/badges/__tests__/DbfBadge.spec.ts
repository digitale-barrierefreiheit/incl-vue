/**
 * Checks badges with a word: their HTML, as the manual prescribes it, in every type and form.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

describe('DbfBadge', () => {
  it('stands right behind the name in a link, with a comma that nobody sees', () => {
    expect(
      renderExample(`
        <DbfLink to="/termine/reparatur-cafe">
          Reparatur-Café<DbfBadge
            type="emphasis"
          >Abgesagt</DbfBadge>
        </DbfLink>`),
    ).toBe(
      canonicalize(`
        <a href="/termine/reparatur-cafe" data-followed-by="space">Reparatur-Café<span
          class="badge-separator">, </span><span
          class="badge badge-emphasis">Abgesagt</span></a>`),
    )
  })

  it('is quiet and round unless the app wants it otherwise', () => {
    const badge = mountExample('<DbfBadge>Ausgebucht</DbfBadge>')
    expect(badge.get('.badge').classes()).toEqual(['badge'])
  })

  it.each([
    'emphasis',
    'emphasis-in-frame',
    'emphasis-filled',
    'error',
    'warning',
    'info',
    'success',
    'important',
  ])('shows the type %s', (type) => {
    const badge = mountExample(`<DbfBadge type="${type}">Verschoben</DbfBadge>`)
    expect(badge.get('.badge').classes()).toEqual(['badge', `badge-${type}`])
  })

  it('has corners if the app wants it', () => {
    const badge = mountExample('<DbfBadge square>Neu</DbfBadge>')
    expect(badge.get('.badge').classes()).toEqual(['badge', 'badge-square'])
  })

  it('stands alone in the cell of a table, without a comma', () => {
    expect(renderExample('<DbfBadge hide-separator>Ausgebucht</DbfBadge>')).toBe(
      canonicalize('<span class="badge">Ausgebucht</span>'),
    )
  })

  it('passes attributes on to the label and not to the comma', () => {
    const badge = mountExample('<DbfBadge id="status">Neu</DbfBadge>')
    expect(badge.get('#status').classes()).toEqual(['badge'])
  })
})
