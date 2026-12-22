/**
 * Checks groups of radio buttons: their HTML, as the manual prescribes it, and their model.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Group with a question that people have to answer.
 */
const PARTICIPATION = `
  <DbfRadioGroup
    v-model="participation"
    legend="Wie nimmst du an der Mitgliederversammlung teil?"
    hint="Die Satzung gibt dir das Recht, per Videotelefonie teilzunehmen."
    :error="error"
    name="teilnahme">
    <DbfRadioButton value="vor-ort">Vor Ort</DbfRadioButton>
    <DbfRadioButton value="video" hint="Nur Mitglieder dürfen bei dir zusehen.">
      Per Videotelefonie
    </DbfRadioButton>
  </DbfRadioGroup>`

describe('DbfRadioGroup', () => {
  it('connects its hint and its error message with the group', () => {
    expect(
      renderExample(PARTICIPATION, {
        participation: ref(),
        error: 'Wähle aus, ob du vor Ort oder per Videotelefonie teilnimmst.',
      }),
    ).toBe(
      canonicalize(`
        <fieldset
          class="field-group"
          role="radiogroup"
          aria-required="true"
          aria-invalid="true"
          aria-describedby="teilnahme-hint teilnahme-error">
          <legend class="field-legend">Wie nimmst du an der Mitgliederversammlung teil?</legend>
          <p class="field-hint" id="teilnahme-hint">Die Satzung gibt dir das Recht, per Videotelefonie teilzunehmen.</p>
          <p class="field-error" id="teilnahme-error">Fehler: Wähle aus, ob du vor Ort oder per Videotelefonie teilnimmst.</p>
          <div class="field-choices">
            <label class="field-choice">
              <input class="field-radio" type="radio" name="teilnahme" value="vor-ort">
              <span>Vor Ort</span>
            </label>
            <label class="field-choice">
              <input
                class="field-radio"
                type="radio"
                name="teilnahme"
                value="video"
                aria-describedby="video-hint">
              <span> Per Videotelefonie </span>
            </label>
            <p class="field-choice-hint" id="video-hint">Nur Mitglieder dürfen bei dir zusehen.</p>
          </div>
        </fieldset>`),
    )
  })

  it('names the reason why an answer is not available', () => {
    expect(
      renderExample(`
        <DbfRadioGroup legend="Möchtest du die Tagesordnung ergänzen?" name="tagesordnung">
          <DbfRadioButton value="vorstand" disabled hint="Die Frist ist vorbei.">
            Ja, mit einem Antrag an den Vorstand
          </DbfRadioButton>
          <DbfRadioButton value="nein">Nein</DbfRadioButton>
        </DbfRadioGroup>`),
    ).toBe(
      canonicalize(`
        <fieldset
          class="field-group"
          role="radiogroup"
          aria-required="true"
          aria-invalid="false"
          aria-describedby="vorstand-hint">
          <legend class="field-legend">Möchtest du die Tagesordnung ergänzen?</legend>
          <div class="field-choices">
            <label class="field-choice">
              <input
                class="field-radio"
                type="radio"
                name="tagesordnung"
                value="vorstand"
                disabled
                aria-describedby="vorstand-hint">
              <span> Ja, mit einem Antrag an den Vorstand </span>
            </label>
            <p class="field-choice-hint" id="vorstand-hint">Die Frist ist vorbei.</p>
            <label class="field-choice">
              <input class="field-radio" type="radio" name="tagesordnung" value="nein">
              <span>Nein</span>
            </label>
          </div>
        </fieldset>`),
    )
  })

  it('holds the value of the chosen answer', async () => {
    const participation = ref<string>()
    const group = mountExample(PARTICIPATION, { participation, error: undefined })
    const [onSite, video] = group.findAll('input')
    expect(group.findAll('input:checked')).toHaveLength(0)
    await video!.setValue(true)
    expect(participation.value).toBe('video')
    participation.value = 'vor-ort'
    await nextTick()
    expect(onSite!.element.checked).toBe(true)
    expect(video!.element.checked).toBe(false)
  })

  it('gives its radio buttons a common name if the app gives none', () => {
    const [first, second, other] = mountExample(`
      <div>
        <DbfRadioGroup legend="Eins">
          <DbfRadioButton value="a">A</DbfRadioButton>
          <DbfRadioButton value="b">B</DbfRadioButton>
        </DbfRadioGroup>
        <DbfRadioGroup legend="Zwei"><DbfRadioButton value="a">A</DbfRadioButton></DbfRadioGroup>
      </div>`)
      .findAll('input')
      .map((radioButton) => radioButton.element.name)
    expect(first).toBeTruthy()
    expect(second).toBe(first)
    expect(other).not.toBe(first)
  })

  it('says when an answer is optional', () => {
    const group = mountExample(`
      <DbfRadioGroup legend="Wie sollen wir dich ansprechen?" optional>
        <DbfRadioButton value="du">Mit Du</DbfRadioButton>
      </DbfRadioGroup>`)
    expect(group.get('legend').text()).toBe('Wie sollen wir dich ansprechen? (freiwillig)')
    expect(group.get('fieldset').attributes()).not.toHaveProperty('aria-required')
  })

  it('neither asks for a setting nor calls it optional', () => {
    const group = mountExample(`
      <DbfRadioGroup legend="Farben" setting optional model-value="hell">
        <DbfRadioButton value="hell">Hell</DbfRadioButton>
        <DbfRadioButton value="dunkel">Dunkel</DbfRadioButton>
      </DbfRadioGroup>`)
    expect(group.get('legend').text()).toBe('Farben')
    expect(group.get('fieldset').attributes()).not.toHaveProperty('aria-required')
    expect(group.get('input:checked').attributes('value')).toBe('hell')
  })

  it('gives its id to the first answer that people can choose', () => {
    const group = mountExample(`
      <DbfRadioGroup id="antrag" legend="Antrag">
        <DbfRadioButton value="vorstand" disabled hint="Die Frist ist vorbei.">Vorstand</DbfRadioButton>
        <DbfRadioButton value="versammlung">Versammlung</DbfRadioButton>
      </DbfRadioGroup>`)
    expect(group.get('#antrag').attributes('value')).toBe('versammlung')
    expect(group.get('fieldset').attributes()).not.toHaveProperty('id')
  })

  it('keeps descriptions that the app has written', () => {
    const group = mountExample(`
      <DbfRadioGroup legend="Frage" error="Antworte." aria-describedby="fussnote">
        <DbfRadioButton value="a" aria-describedby="anmerkung">A</DbfRadioButton>
      </DbfRadioGroup>`)
    expect(group.get('fieldset').attributes('aria-describedby')).toBe(
      `fussnote ${group.get('.field-error').attributes('id')}`,
    )
    expect(group.get('input').attributes('aria-describedby')).toBe('anmerkung')
  })

  it('warns if an answer is disabled without a hint', () => {
    mountExample(`
      <DbfRadioGroup legend="Frage">
        <DbfRadioButton value="a" disabled>A</DbfRadioButton>
      </DbfRadioGroup>`)
    expectWarning('A disabled radio button needs a `hint`')
  })
})

describe('DbfRadioButton', () => {
  it('refuses to stand on its own, where nobody could take the choice back', () => {
    expect(() => mountExample('<DbfRadioButton value="a">A</DbfRadioButton>')).toThrow(
      'A radio button needs a `DbfRadioGroup`',
    )
  })
})
