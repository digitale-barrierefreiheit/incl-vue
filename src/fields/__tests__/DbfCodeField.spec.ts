/**
 * Checks the code field: its HTML, as the manual prescribes it, its model and when its digits stand in groups.
 *
 * @module
 */
import type { DOMWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick, ref, type Ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

/**
 * A code field on the page.
 */
interface ShownCodeField {
  /** Input of the field. */
  input: Omit<DOMWrapper<HTMLInputElement>, 'exists'>
  /** What the app knows of the code. */
  code: Ref<string>
}

/**
 * Shows a field for a code of twelve digits and a button behind it.
 *
 * @param initialCode - Code that the app knows from the start.
 * @returns The field.
 */
function mountCodeField(initialCode = ''): ShownCodeField {
  const code = ref(initialCode)
  const page = mountExample(
    '<DbfCodeField v-model="code" label="Code" :digits="12" /><button>Weiter</button>',
    { code },
  )
  return { input: page.get<HTMLInputElement>('input'), code }
}

describe('DbfCodeField', () => {
  it('is as wide as a code from a letter', () => {
    expect(
      renderExample(`
        <DbfCodeField
          id="code"
          model-value=""
          label="Code"
          hint="Er steht oben in deinem Brief und hat 12 Ziffern."
          :digits="12"
          name="code" />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="code">Code</label>
          <p class="field-hint" id="code-hint">Er steht oben in deinem Brief und hat 12 Ziffern.</p>
          <div class="field-code">
            <input
              class="field-input"
              id="code"
              name="code"
              size="14"
              inputmode="numeric"
              autocomplete="off"
              spellcheck="false"
              aria-required="true"
              aria-invalid="false"
              aria-describedby="code-hint">
          </div>
        </div>`),
    )
  })

  it('takes a code from a message, in groups of three', () => {
    const page = mountExample(`
      <DbfCodeField
        model-value="482173"
        as-page-title
        label="Code aus der SMS"
        :digits="6"
        :group-size="3"
        autocomplete="one-time-code" />`)
    const { element } = page.get<HTMLInputElement>('.field-code > input')
    expect(element.size).toBe(7)
    expect(element.dataset.group).toBe('3')
    expect(element.autocomplete).toBe('one-time-code')
    expect(element.value).toBe('482 173')
    expect(page.get('h1 > label').text()).toBe('Code aus der SMS')
  })

  it('shows a code of the app in groups, and the next one, too', async () => {
    const { input, code } = mountCodeField('482173901156')
    expect(input.element.value).toBe('4821 7390 1156')
    code.value = '111122223333'
    await nextTick()
    expect(input.element.value).toBe('1111 2222 3333')
  })

  it('gives the app the code without gaps and keeps what people write until they leave', async () => {
    const { input, code } = mountCodeField()
    input.element.focus()
    input.element.value = '4821-7390 1156'
    await input.trigger('input', { inputType: 'insertText' })
    expect(code.value).toBe('482173901156')
    expect(input.element.value).toBe('4821-7390 1156')

    await input.trigger('focusout')
    expect(input.element.value).toBe('4821-7390 1156')

    input.element.blur()
    await nextTick()
    expect(input.element.value).toBe('4821 7390 1156')
  })

  it('keeps letters for the app, which says what is wrong', async () => {
    const { input, code } = mountCodeField()
    await input.setValue('4821 7390 115O')
    input.element.focus()
    input.element.blur()
    await nextTick()
    expect(input.element.value).toBe('4821 7390 115O')
    expect(code.value).toBe('48217390115O')
  })

  it.each([{}, { inputType: 'insertReplacementText' }])(
    'shows a code in groups at once if a program has filled it in (%o)',
    async (event) => {
      const { input, code } = mountCodeField()
      input.element.value = '482173901156'
      await input.trigger('input', event)
      expect(input.element.value).toBe('4821 7390 1156')
      expect(code.value).toBe('482173901156')
    },
  )

  it('shows a code in groups again if a program fills in the same one once more', async () => {
    const { input, code } = mountCodeField('482173901156')
    input.element.value = '482173901156'
    await input.trigger('input')
    expect(input.element.value).toBe('4821 7390 1156')
    expect(code.value).toBe('482173901156')
  })

  it('takes a code that a program has written without any event when people send it', async () => {
    const code = ref('')
    const form = mountExample(
      '<form @submit.prevent><DbfCodeField v-model="code" label="Code" :digits="12" /></form>',
      { code },
    )
    form.get('input').element.value = '4821 7390 1156'
    await form.trigger('submit')
    expect(code.value).toBe('482173901156')
  })

  it('takes a code that a program has written without any event when people leave', async () => {
    const { input, code } = mountCodeField()
    input.element.focus()
    input.element.value = '482173901156'
    input.element.blur()
    await nextTick()
    expect(input.element.value).toBe('4821 7390 1156')
    expect(code.value).toBe('482173901156')
  })
})
