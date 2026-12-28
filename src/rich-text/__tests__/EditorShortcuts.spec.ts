/**
 * Checks the list of keys below the text of the editor: its HTML, as the manual prescribes it.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { canonicalize } from '../../__tests__/examples.ts'
import type { ButtonLabels } from '../buttons.ts'
import EditorShortcuts from '../EditorShortcuts.vue'

/**
 * Shows the list below a toolbar.
 *
 * @param labels - What the buttons of the toolbar show.
 * @returns The HTML of the list.
 */
function show(labels: ButtonLabels): string {
  return canonicalize(mount(EditorShortcuts, { props: { labels } }).html({ raw: true }))
}

describe('EditorShortcuts', () => {
  it('names all keys, and those of a Mac', () => {
    expect(show('words')).toBe(
      canonicalize(`
        <details class="disclosure">
          <summary class="disclosure-title">Tastenkürzel</summary>
          <div class="disclosure-content">
            <dl class="shortcut-list">
              <div><dt>Rückgängig</dt><dd>Strg+Z</dd></div>
              <div><dt>Wiederholen</dt><dd>Strg+Y oder Strg+<wbr>Umschalt+Z</dd></div>
              <div><dt>Überschrift</dt><dd>Umschalt+<wbr>Alt+2</dd></div>
              <div><dt>Fett</dt><dd>Strg+B</dd></div>
              <div><dt>Verlinken</dt><dd>Strg+K</dd></div>
              <div><dt>Liste</dt><dd>Strg+<wbr>Umschalt+8</dd></div>
              <div><dt>Nummerierung</dt><dd>Strg+<wbr>Umschalt+7</dd></div>
              <div><dt>Zu den Buttons</dt><dd>Alt+F10</dd></div>
              <div><dt>Zurück in den Text</dt><dd>Alt+F10 oder Escape-Taste</dd></div>
              <div><dt>Neue Zeile im selben Absatz</dt><dd>Umschalt+<wbr>Eingabetaste</dd></div>
              <div><dt>Liste beenden</dt><dd>Eingabetaste in einem leeren Punkt</dd></div>
            </dl>
            <p>Auf dem Mac nimmst du statt Strg die Befehlstaste und statt Alt die Wahltaste. „Überschrift“ ist dort Befehlstaste+<wbr>Wahltaste+2. Für F10 brauchst du oft zusätzlich die Taste fn.</p>
          </div>
        </details>`),
    )
  })

  it('shows no symbols where the buttons have words', () => {
    expect(show('both')).toBe(show('words'))
  })

  it('explains the symbols where the buttons show nothing else', () => {
    const list = show('symbols')
    expect(list).toContain('Symbole und Tastenkürzel')
    expect(list).toContain(
      canonicalize(
        '<dt><span class="icon icon-list-numbered" aria-hidden="true"></span> Nummerierung</dt>',
      ),
    )
    expect(list).toContain('<dt>Zu den Buttons</dt>')
    expect(list).toContain('<dt>Zurück in den Text</dt>\n<dd>Alt+F10</dd>')
  })
})
