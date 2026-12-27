/**
 * Checks the call to action: its HTML for every kind of destination, as the manual prescribes it.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { canonicalize, renderExample } from '../../__tests__/examples.ts'

describe('DbfCallToAction', () => {
  it('leads to a page of the app', () => {
    expect(
      renderExample(`
        <DbfCallToAction to="/mitglied-werden">
          Mitgliedsantrag ansehen
        </DbfCallToAction>`),
    ).toBe(
      canonicalize(
        '<a class="call-to-action" href="/mitglied-werden"><span>Mitgliedsantrag ansehen</span></a>',
      ),
    )
  })

  it('states format and size of a file', () => {
    expect(
      renderExample(`
        <DbfCallToAction to="/files/satzung.pdf" :file="{ format: 'PDF', bytes: 396900 }">
          Satzung herunterladen
        </DbfCallToAction>`),
    ).toBe(
      canonicalize(
        `<a class="call-to-action file-link" href="/files/satzung.pdf"><span>Satzung
          herunterladen</span> <span class="file-link-details">(PDF, 388&#8239;KB)</span></a>`,
      ),
    )
  })

  it('leads back', () => {
    expect(
      renderExample(`
        <DbfCallToAction to="/komponenten/" direction="backward">
          Zurück zu allen Komponenten
        </DbfCallToAction>`),
    ).toBe(
      canonicalize(
        `<a class="call-to-action button-backward"
          href="/komponenten/"><span>Zurück zu allen Komponenten</span></a>`,
      ),
    )
  })

  it('keeps its symbol at the end, although it is narrow', () => {
    expect(
      renderExample(
        '<DbfCallToAction to="/marke/farben" icon-at-end>Farben finden</DbfCallToAction>',
      ),
    ).toBe(
      canonicalize(
        `<a class="call-to-action call-to-action-icon-at-end"
          href="/marke/farben"><span>Farben finden</span></a>`,
      ),
    )
  })

  it('says that people sign in on another website', () => {
    expect(
      renderExample(`
        <DbfCallToAction to="https://digitalebarrierefreiheit.sharepoint.com/" sign-in-required>
          Mitgliederbereich öffnen
        </DbfCallToAction>`),
    ).toBe(
      canonicalize(
        `<a class="call-to-action link-external link-protected"
          href="https://digitalebarrierefreiheit.sharepoint.com/"><span>Mitgliederbereich öffnen</span><span
          class="visually-hidden"> (externer Link, Anmeldung nötig)</span></a>`,
      ),
    )
  })
})
