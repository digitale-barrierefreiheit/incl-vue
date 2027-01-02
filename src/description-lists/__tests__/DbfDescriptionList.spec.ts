/**
 * Checks description lists: their HTML, as the manual prescribes it, and the warning about a value without a name.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfDescriptionList', () => {
  it('names a value for every name, in columns if the app wants so', () => {
    expect(
      renderExample(`
        <DbfDescriptionList columns>
          <DbfDescription name="Wo">
            <strong>Online</strong><br>
            Den Link bekommst du nach der Anmeldung.
          </DbfDescription>
          <DbfDescription name="Kosten"><strong>Keine</strong></DbfDescription>
        </DbfDescriptionList>`),
    ).toBe(
      canonicalize(`
        <dl class="description-list description-list-in-columns">
          <div>
            <dt>Wo</dt>
            <dd>
              <strong>Online</strong><br>
              Den Link bekommst du nach der Anmeldung.
            </dd>
          </div>
          <div>
            <dt>Kosten</dt>
            <dd><strong>Keine</strong></dd>
          </div>
        </dl>`),
    )
  })

  it('stands one below the other, and in the look of terms only if the app says so', () => {
    expect(mountExample('<DbfDescriptionList />').get('dl').classes()).toEqual(['description-list'])
    expect(mountExample('<DbfDescriptionList terms />').get('dl').classes()).toEqual([
      'description-list',
      'description-list-of-terms',
    ])
  })
})

describe('DbfDescription', () => {
  it('leads to a page where people change the value, with a name that is more than text', () => {
    expect(
      renderExample(`
        <DbfDescription>
          <template #name>Neue Adresse<DbfBadge>Wird geprüft</DbfBadge></template>
          <strong>Nebenweg 7<br>12345 Musterstadt</strong><br>
          Bis wir die neue Adresse geprüft haben, gilt die alte.
          <template #change>
            <DbfLink to="/leihregal/ausweis-beantragen/adresse/aendern">Neue Adresse ändern</DbfLink>
          </template>
        </DbfDescription>`),
    ).toBe(
      canonicalize(`
        <div>
          <dt>Neue Adresse<span class="badge-separator">, </span><span class="badge">Wird geprüft</span></dt>
          <dd>
            <strong>Nebenweg 7<br>12345 Musterstadt</strong><br>
            Bis wir die neue Adresse geprüft haben, gilt die alte.
          </dd>
          <dd class="record-link change-link">
            <a href="/leihregal/ausweis-beantragen/adresse/aendern" data-followed-by="space">Neue Adresse ändern</a>
          </dd>
        </div>`),
    )
  })

  it('makes a link that stands alone in its line a target of its own', () => {
    const example = mountExample(`
      <DbfDescription name="Telefon" only-link>
        <DbfLink to="tel:+4991147794240">+49 911 4779424-0</DbfLink>
      </DbfDescription>`)
    expect(example.get('dd').classes()).toEqual(['record-link'])
  })

  it('warns about a value without a name', () => {
    mountExample('<DbfDescription>12 Plätze</DbfDescription>')
    expectWarning('A description needs a `name`, as a prop or as a slot.')
  })
})
