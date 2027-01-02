/**
 * Checks fields and groups whose question is the title of a page that asks nothing else.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

/**
 * Words of the question.
 */
const QUESTION = 'Wo möchtest du Geräte abholen?'

/**
 * Attributes that a field needs besides its label.
 */
const FIELDS = {
  DbfTextField: '',
  DbfTextArea: '',
  DbfDropdown: ':options="[]"',
}

/**
 * Attributes and choices that a group needs besides its legend.
 */
const GROUPS = {
  DbfCheckboxGroup: '><DbfCheckbox value="bus">Am Bücherbus</DbfCheckbox',
  DbfRadioGroup: '><DbfRadioButton value="bus">Am Bücherbus</DbfRadioButton',
  DbfSelectionList: `:options="[]" :nouns="{ one: 'Ort', many: 'Orte' }"`,
}

describe('a question as the title of its page', () => {
  it('labels the field, as the manual shows it', () => {
    expect(
      renderExample(`
        <DbfTextField
          id="name"
          model-value=""
          as-page-title
          label="Wie heißt du?"
          hint="Vor- und Nachname, wie sie auf dem Ausweis stehen sollen."
          name="name"
          autocomplete="name"
          spellcheck="false" />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <h1>
            <label class="field-label" for="name">Wie heißt du?</label>
          </h1>
          <p class="field-hint" id="name-hint">Vor- und Nachname, wie sie auf dem Ausweis stehen sollen.</p>
          <input
            class="field-input"
            id="name"
            name="name"
            inputmode="text"
            autocomplete="name"
            spellcheck="false"
            aria-required="true"
            aria-invalid="false"
            aria-describedby="name-hint">
        </div>`),
    )
  })

  it.each(Object.entries(FIELDS))('stands around the label of a %s', (name, attributes) => {
    const page = mountExample(
      `<${name} model-value="" as-page-title label="${QUESTION}" ${attributes} />`,
    )
    expect(page.get('.field > h1 > label').text()).toBe(QUESTION)
  })

  it.each(Object.entries(GROUPS))('stands inside the legend of a %s', (name, content) => {
    const page = mountExample(`<${name} as-page-title legend="${QUESTION}" ${content}></${name}>`)
    expect(page.get('fieldset > legend.field-legend > h1').text()).toBe(QUESTION)
  })

  it.each([...Object.entries(FIELDS), ...Object.entries(GROUPS)])(
    'is no title of a page if a %s does not say so',
    (name, content) => {
      const words = name in FIELDS ? `model-value="" label="${QUESTION}"` : `legend="${QUESTION}"`
      const page = mountExample(`<${name} ${words} ${content}></${name}>`)
      expect(page.find('h1').exists()).toBe(false)
      expect(page.text()).toContain(QUESTION)
    },
  )
})
