/**
 * Checks the text field: its HTML in every state, as the manual prescribes it, and its model.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ref, type Ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfTextField', () => {
  it('connects its label, its hint and its error message with the input', () => {
    expect(
      renderExample(`
        <DbfTextField
          id="email"
          model-value=""
          label="E-Mail-Adresse"
          hint="Über diese Adresse erreichen wir dich."
          error="Gib die E-Mail-Adresse mit @ ein."
          inputmode="email"
          name="email"
          autocomplete="email" />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="email">E-Mail-Adresse</label>
          <p class="field-hint" id="email-hint">Über diese Adresse erreichen wir dich.</p>
          <p class="field-error" id="email-error">Fehler: Gib die E-Mail-Adresse mit @ ein.</p>
          <input
            class="field-input"
            id="email"
            name="email"
            inputmode="email"
            autocomplete="email"
            autocapitalize="none"
            autocorrect="off"
            spellcheck="false"
            aria-required="true"
            aria-invalid="true"
            aria-describedby="email-hint email-error">
        </div>`),
    )
  })

  it('says that nobody has to fill it in', () => {
    expect(
      renderExample(`
        <DbfTextField id="zusatz" model-value="" label="Adresszusatz" optional />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="zusatz">Adresszusatz <span
            class="field-optional">(freiwillig)</span></label>
          <input class="field-input" id="zusatz" inputmode="text" aria-invalid="false">
        </div>`),
    )
  })

  it.each(['readonly', 'disabled'])('asks for no answer while it is %s', (state) => {
    expect(
      renderExample(`
        <DbfTextField
          id="nummer"
          model-value=""
          label="Mitgliedsnummer"
          hint="Die Nummer vergibt der Verein."
          class="identifier"
          :size="5"
          ${state} />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="nummer">Mitgliedsnummer</label>
          <p class="field-hint" id="nummer-hint">Die Nummer vergibt der Verein.</p>
          <input
            class="field-input identifier"
            id="nummer"
            inputmode="text"
            size="5"
            aria-describedby="nummer-hint"
            ${state}>
        </div>`),
    )
  })

  it.each(['readonly', 'disabled'])('warns if it is %s without a hint', (state) => {
    mountExample(`<DbfTextField model-value="" label="Mitgliedsnummer" ${state} />`)
    expectWarning('needs a `hint` that says why')
  })

  it('gives every input an id of its own', () => {
    const fields = mountExample(`
      <DbfTextField model-value="" label="Vorname" />
      <DbfTextField model-value="" label="Nachname" />`)
    const ids = fields.findAll('input').map((input) => input.attributes('id'))
    expect(new Set(ids).size).toBe(2)
    expect(fields.findAll('label').map((label) => label.attributes('for'))).toEqual(ids)
  })

  it('keeps a description that the app has written', () => {
    const field = mountExample(`
      <DbfTextField
        id="ort"
        model-value=""
        label="Ort"
        hint="Ohne Postleitzahl."
        aria-describedby="anschrift" />`)
    expect(field.get('input').attributes('aria-describedby')).toBe('anschrift ort-hint')
  })

  it.each(['email', 'url'])('leaves the text as people type it with inputmode %s', (inputmode) => {
    const field = mountExample(
      `<DbfTextField model-value="" label="Adresse" inputmode="${inputmode}" />`,
    )
    expect(field.get('input').attributes()).toMatchObject({
      autocapitalize: 'none',
      autocorrect: 'off',
      spellcheck: 'false',
    })
  })

  it('writes what people type into the model and shows what the model holds', async () => {
    const name = ref('Anna')
    const field = mountExample('<DbfTextField v-model="name" label="Vorname" />', { name })
    const input = field.get('input')
    expect(input.element.value).toBe('Anna')
    await input.setValue('Berta')
    expect(name.value).toBe('Berta')
    name.value = 'Clara'
    await field.vm.$nextTick()
    expect(input.element.value).toBe('Clara')
  })
})

describe('a text that a program for speech input writes without telling the page', () => {
  /**
   * Fields of an app that asks for a name, in a form, and for a place outside it.
   */
  interface ShownFields {
    /** The page. */
    page: VueWrapper
    /** What the app knows of the name. */
    name: Ref<string>
    /** What the app knows of the place. */
    place: Ref<string>
    /** Input for the name. */
    nameInput: HTMLInputElement
    /** Input for the place. */
    placeInput: HTMLInputElement
  }

  /**
   * Shows the fields. The app says what is wrong as soon as people send the form without a name.
   *
   * @returns The fields.
   */
  function mountFields(): ShownFields {
    const [name, place, error] = [ref(''), ref(''), ref('')]
    const page = mountExample(
      `<form @submit.prevent="check"><DbfTextField v-model="name" label="Name" :error="error" /></form>
      <DbfTextField v-model="place" label="Ort" />`,
      {
        name,
        place,
        error,
        check: () => (error.value = name.value ? '' : 'Gib deinen Namen ein.'),
      },
    )
    const [nameInput, placeInput] = page.findAll('input').map(({ element }) => element)
    return { page, name, place, nameInput: nameInput!, placeInput: placeInput! }
  }

  it('reaches the app and stays in the field when people send the form', async () => {
    const { page, name, nameInput } = mountFields()
    nameInput.value = 'Kim Beispiel'
    await page.get('form').trigger('submit')
    expect(name.value).toBe('Kim Beispiel')
    expect(nameInput.value).toBe('Kim Beispiel')
    expect(page.find('.field-error').exists()).toBe(false)
  })

  it('reaches the app when people leave the field', () => {
    const { place, placeInput } = mountFields()
    placeInput.focus()
    placeInput.value = 'Musterstadt'
    placeInput.blur()
    expect(place.value).toBe('Musterstadt')
  })

  it('waits while people send another form', async () => {
    const { page, place, placeInput } = mountFields()
    placeInput.value = 'Musterstadt'
    await page.get('form').trigger('submit')
    expect(place.value).toBe('')
  })
})
