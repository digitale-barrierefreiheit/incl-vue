/**
 * Checks the text area: its HTML, as the manual prescribes it, and the count of a limited text for
 * everyone who sees or hears it.
 *
 * @module
 */
import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref, type Ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Text area with a limit of ten characters and the elements that show and say its count.
 */
interface LimitedTextArea {
  /** The form around the text area. */
  form: VueWrapper
  /** The text area. */
  area: Omit<DOMWrapper<HTMLTextAreaElement>, 'exists'>
  /** Model of the text area. */
  text: Ref<string>
  /** Reads the count that everyone sees. */
  readCount: () => string
  /** Reads the region from which screen readers read the count. */
  readStatus: () => string
  /** Tells whether screen readers read out changes of the count. */
  isReadOut: () => boolean
}

/**
 * Shows a text area with a limit of ten characters.
 *
 * @param initialText - Text that stands in the text area from the start.
 * @returns The text area and its count.
 */
async function mountLimited(initialText = ''): Promise<LimitedTextArea> {
  const text = ref(initialText)
  const form = mountExample(
    `<form>
      <DbfTextArea v-model="text" label="Titel" hint="In höchstens 10 Zeichen." :limit="10" />
    </form>`,
    { text },
  )
  await nextTick()
  const status = form.get('[role="status"]')
  return {
    form,
    area: form.get('textarea'),
    text,
    readCount: () => form.get('.field-count').text(),
    readStatus: () => status.text(),
    isReadOut: () => status.attributes('aria-live') === 'polite',
  }
}

/**
 * Lets time pass until the page shows what has changed meanwhile.
 *
 * @param seconds - How long to wait.
 */
async function wait(seconds: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(seconds * 1000)
}

describe('DbfTextArea', () => {
  it('connects its label and its hint with the text area', () => {
    expect(
      renderExample(`
        <DbfTextArea
          id="nachricht"
          model-value="Hallo"
          label="Deine Nachricht"
          hint="Schreib uns, worum es geht."
          name="nachricht" />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="nachricht">Deine Nachricht</label>
          <p class="field-hint" id="nachricht-hint">Schreib uns, worum es geht.</p>
          <textarea
            class="field-input"
            id="nachricht"
            name="nachricht"
            rows="5"
            aria-required="true"
            aria-invalid="false"
            aria-describedby="nachricht-hint"></textarea>
        </div>`),
    )
  })

  it('counts the characters of a limited text', () => {
    expect(
      renderExample(`
        <DbfTextArea
          id="alternativtext"
          model-value="Ein Hund"
          label="Alternativtext"
          hint="In höchstens 80 Zeichen."
          :rows="3"
          :limit="80" />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="alternativtext">Alternativtext</label>
          <p class="field-hint" id="alternativtext-hint">In höchstens 80 Zeichen.</p>
          <textarea
            class="field-input"
            id="alternativtext"
            rows="3"
            data-limit="80"
            aria-required="true"
            aria-invalid="false"
            aria-describedby="alternativtext-hint"></textarea>
          <p class="field-count" aria-hidden="true">Noch 72 Zeichen</p>
          <p class="visually-hidden" role="status" aria-live="off">Noch 72 Zeichen</p>
        </div>`),
    )
  })

  it('writes what people type into the model', async () => {
    const text = ref('')
    const area = mountExample('<DbfTextArea v-model="text" label="Nachricht" />', { text })
    await area.get('textarea').setValue('Hallo')
    expect(text.value).toBe('Hallo')
  })

  it.each(['readonly', 'disabled'])('warns if it is %s without a hint', (state) => {
    mountExample(`<DbfTextArea model-value="" label="Nachricht" ${state} />`)
    expectWarning('needs a `hint` that says why')
  })

  it('lets the app know what a program for speech input has written without an event', () => {
    const text = ref('')
    const area = mountExample('<DbfTextArea v-model="text" label="Nachricht" />', { text }).get(
      'textarea',
    ).element
    area.focus()
    area.value = 'Ich komme gern.'
    area.blur()
    expect(text.value).toBe('Ich komme gern.')
  })

  it('warns if no hint names its limit', () => {
    mountExample('<DbfTextArea model-value="" label="Titel" :limit="10" />')
    expectWarning('A `limit` needs a `hint`')
  })
})

describe('the count of a limited text', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  })

  it('follows every character for everyone who sees it', async () => {
    const { area, readCount } = await mountLimited()
    await area.setValue('Hallo')
    expect(readCount()).toBe('Noch 5 Zeichen')
  })

  it('never cuts the text off, but says how much is too much', async () => {
    const { form, area, readCount, text } = await mountLimited()
    await area.setValue('Hallo zusammen')
    expect(text.value).toBe('Hallo zusammen')
    expect(readCount()).toBe('4 Zeichen zu viel')
    expect(form.get('.field-count').classes()).toContain('field-count-exceeded')
  })

  it('follows the model while nobody writes', async () => {
    const { text, readCount, readStatus, isReadOut } = await mountLimited('Hallo')
    text.value = ''
    await nextTick()
    expect(readCount()).toBe('Noch 10 Zeichen')
    expect(readStatus()).toBe('Noch 10 Zeichen')
    expect(isReadOut()).toBe(false)
  })

  it('is read out only after a pause of three seconds', async () => {
    const { area, readStatus, isReadOut } = await mountLimited()
    area.element.focus()
    await nextTick()
    expect(isReadOut()).toBe(true)
    expect(readStatus()).toBe('Noch 10 Zeichen')
    await area.setValue('Hallo')
    await wait(3)
    expect(readStatus()).toBe('Noch 10 Zeichen')
    await wait(1)
    expect(readStatus()).toBe('Noch 5 Zeichen')
  })

  it('is not read out while people go on writing', async () => {
    const { area, readStatus } = await mountLimited()
    area.element.focus()
    for (const text of ['a', 'ab', 'abc', 'abcd', 'abcde']) {
      await area.setValue(text)
      await wait(1)
    }
    expect(readStatus()).toBe('Noch 10 Zeichen')
  })

  it('notices what a program for speech input writes without an event', async () => {
    const { area, readCount, readStatus } = await mountLimited()
    area.element.focus()
    area.element.value = 'Diktat'
    await wait(1)
    expect(readCount()).toBe('Noch 4 Zeichen')
    await wait(3)
    expect(readStatus()).toBe('Noch 4 Zeichen')
  })

  it('is read out in the first pause of whoever comes to a text that is too long', async () => {
    const { area, readStatus } = await mountLimited('Hallo zusammen')
    area.element.focus()
    await nextTick()
    expect(readStatus()).toBe('')
    await wait(3)
    expect(readStatus()).toBe('4 Zeichen zu viel')
  })

  it('falls silent as soon as people leave the text area', async () => {
    const { area, readStatus, isReadOut } = await mountLimited()
    area.element.focus()
    await area.setValue('Hallo')
    area.element.blur()
    await wait(0)
    expect(isReadOut()).toBe(false)
    expect(readStatus()).toBe('Noch 5 Zeichen')
    expect(vi.getTimerCount()).toBe(0)
  })

  it('falls silent when the text area loses the focus without an event', async () => {
    const { area, isReadOut } = await mountLimited()
    area.element.focus()
    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(document.body)
    await wait(1)
    expect(isReadOut()).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('counts anew after the form was reset', async () => {
    const { form, area, readCount } = await mountLimited()
    await area.setValue('Hallo')
    form.get('form').element.reset()
    await vi.waitFor(() => expect(readCount()).toBe('Noch 10 Zeichen'))
  })

  it('counts anew when the browser restores the page', async () => {
    const { area, readCount } = await mountLimited()
    area.element.value = 'Hallo'
    window.dispatchEvent(new Event('pageshow'))
    await nextTick()
    expect(readCount()).toBe('Noch 5 Zeichen')
  })

  it('is read out to whoever was in the text area before the scripts arrived', async () => {
    const text = ref('')
    const attachedArea = document.createElement('textarea')
    vi.spyOn(document, 'activeElement', 'get').mockImplementation(
      () => document.querySelector('textarea') ?? attachedArea,
    )
    const example = mountExample(
      '<DbfTextArea v-model="text" label="Titel" hint="In höchstens 10 Zeichen." :limit="10" />',
      { text },
    )
    await nextTick()
    expect(example.get('[role="status"]').attributes('aria-live')).toBe('polite')
  })

  it('stops counting when the text area leaves the page', async () => {
    const { form, area } = await mountLimited()
    area.element.focus()
    form.unmount()
    await wait(0)
    expect(vi.getTimerCount()).toBe(0)
  })
})
