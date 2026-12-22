/**
 * Checks error summaries: their HTML, as the manual prescribes it, when they take the focus and where
 * their links lead.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

/**
 * Form with an error summary and two fields.
 */
const REGISTRATION = `
  <form>
    <DbfErrorSummary title="Deine Anmeldung wurde nicht gesendet." :errors="errors" />
    <DbfTextField id="email" label="E-Mail-Adresse" :error="errors.email" model-value="" />
    <DbfRadioGroup id="teilnahme" legend="Wie nimmst du teil?" :error="errors.teilnahme">
      <DbfRadioButton value="vor-ort">Vor Ort</DbfRadioButton>
      <DbfRadioButton value="video">Per Videotelefonie</DbfRadioButton>
    </DbfRadioGroup>
  </form>`

/**
 * Errors after the form was sent empty.
 */
const ERRORS = {
  email: 'Gib deine E-Mail-Adresse ein.',
  teilnahme: 'Wähle aus, wie du teilnimmst.',
}

describe('DbfErrorSummary', () => {
  it('names every error with a link to its field', () => {
    expect(
      renderExample(
        '<DbfErrorSummary title="Deine Anmeldung wurde nicht gesendet." :errors="errors" />',
        { errors: ERRORS },
      ),
    ).toBe(
      canonicalize(`
        <div class="notice notice-error error-summary" tabindex="-1">
          <div role="alert">
            <h2 class="notice-title">
              <span class="notice-label">Fehler<span class="visually-hidden">:</span></span>
              Deine Anmeldung wurde nicht gesendet.</h2>
            <ul class="link-list" role="list">
              <li><a href="#email">Gib deine E-Mail-Adresse ein.</a></li>
              <li><a href="#teilnahme">Wähle aus, wie du teilnimmst.</a></li>
            </ul>
          </div>
        </div>`),
    )
  })

  it('takes the level of its heading from the app', () => {
    const example = mountExample(
      '<DbfErrorSummary title="Nicht gesendet." :errors="errors" :heading-level="3" />',
      { errors: ERRORS },
    )
    expect(example.get('h3').text()).toBe('Fehler: Nicht gesendet.')
  })

  it('shows nothing without errors', () => {
    const example = mountExample(REGISTRATION, { errors: {} })
    expect(example.find('.error-summary').exists()).toBe(false)
    expect(document.activeElement).toBe(document.body)
  })

  it('takes the focus whenever the form was sent with errors, even with the same ones', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const errors = ref<Record<string, string>>({})
    const example = mountExample(REGISTRATION, { errors })
    errors.value = { ...ERRORS }
    await nextTick()
    const summary = example.get('.error-summary').element
    expect(document.activeElement).toBe(summary)
    expect(scrollIntoView.mock.contexts).toEqual([summary])
    example.get('input').element.focus()
    errors.value = { ...ERRORS }
    await nextTick()
    expect(document.activeElement).toBe(summary)
  })

  it('takes the focus if there are errors from the start', () => {
    const example = mountExample(REGISTRATION, { errors: ERRORS })
    expect(document.activeElement).toBe(example.get('.error-summary').element)
  })

  it('stays where it is while people correct their errors', async () => {
    const errors = ref<Record<string, string>>({ ...ERRORS })
    const example = mountExample(REGISTRATION, { errors })
    example.get('input').element.focus()
    delete errors.value.email
    await nextTick()
    expect(example.findAll('.error-summary li')).toHaveLength(1)
    expect(document.activeElement).toBe(example.get('input').element)
  })

  it('leads to the field of an error', async () => {
    const example = mountExample(REGISTRATION, { errors: ERRORS })
    const link = example.get<HTMLAnchorElement>('a[href="#teilnahme"]')
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    link.element.dispatchEvent(click)
    await nextTick()
    expect(click.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(example.get('input[value="vor-ort"]').element)
  })

  it.each([{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }])(
    'leaves a click with %o to the browser, which opens another tab or window',
    (keys) => {
      const example = mountExample(REGISTRATION, { errors: ERRORS })
      const click = new MouseEvent('click', { bubbles: true, cancelable: true, ...keys })
      example.get('a[href="#email"]').element.dispatchEvent(click)
      expect(click.defaultPrevented).toBe(false)
      expect(document.activeElement).toBe(example.get('.error-summary').element)
    },
  )

  it('leaves a link to the browser whose field is not on the page', () => {
    const example = mountExample(REGISTRATION, { errors: { telefon: 'Gib deine Nummer ein.' } })
    const click = new MouseEvent('click', { bubbles: true, cancelable: true })
    example.get('a[href="#telefon"]').element.dispatchEvent(click)
    expect(click.defaultPrevented).toBe(false)
  })
})
