/**
 * Checks toggle buttons that stand on their own: their HTML, as the manual prescribes it, and how
 * people switch them.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfToggleButton', () => {
  it('is a checkbox with a symbol before its label', () => {
    expect(
      renderExample(
        `<DbfToggleButton icon="captions" name="untertitel">Untertitel</DbfToggleButton>`,
      ),
    ).toBe(
      canonicalize(`
        <label class="toggle-button">
          <input class="toggle-button-control" type="checkbox" name="untertitel">
          <span class="icon icon-captions" aria-hidden="true"></span>
          <span>Untertitel</span>
        </label>`),
    )
  })

  it('switches with a click and with the Enter key', async () => {
    const showsCaptions = ref(false)
    const example = mountExample(
      '<DbfToggleButton v-model="showsCaptions">Untertitel</DbfToggleButton>',
      { showsCaptions },
    )
    await example.get('label').trigger('click')
    expect(showsCaptions.value).toBe(true)
    await example.get('input').trigger('keydown', { key: 'Enter' })
    expect(showsCaptions.value).toBe(false)
  })

  it('keeps its label for screen readers when only the symbol is visible', () => {
    const example = mountExample(
      '<DbfToggleButton icon="captions" hide-label>Untertitel</DbfToggleButton>',
    )
    expect(example.get('.visually-hidden').text()).toBe('Untertitel')
  })

  it('shows no check mark if the app hides it', () => {
    const example = mountExample('<DbfToggleButton hide-check-mark>Montag</DbfToggleButton>')
    expect(example.get('label').classes()).toContain('toggle-button-without-check-mark')
  })

  it('says below itself why it is not available', () => {
    expect(
      renderExample(
        '<DbfToggleButton disabled hint="Überschriften sind immer fett.">Fett</DbfToggleButton>',
      ),
    ).toBe(
      canonicalize(`
        <label class="toggle-button">
          <input
            class="toggle-button-control"
            type="checkbox"
            disabled
            aria-describedby="fett-hint">
          <span>Fett</span>
        </label>
        <p id="fett-hint">Überschriften sind immer fett.</p>`),
    )
  })

  it('names a reason that already stands on the page', () => {
    const example = mountExample(`
      <DbfToggleButton disabled hint-id="ueberschrift-hint" aria-describedby="fussnote">
        Kursiv
      </DbfToggleButton>`)
    expect(example.get('input').attributes('aria-describedby')).toBe('fussnote ueberschrift-hint')
    expect(example.find('p').exists()).toBe(false)
  })

  it('warns if it is disabled without a reason', () => {
    mountExample('<DbfToggleButton disabled>Fett</DbfToggleButton>')
    expectWarning('A disabled toggle button needs a `hint` or a `hintId`')
  })
})
