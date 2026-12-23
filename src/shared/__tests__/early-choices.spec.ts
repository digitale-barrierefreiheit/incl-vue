/**
 * Checks that a page keeps what people have chosen before its scripts have arrived.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { openServerPage } from '../../__tests__/server-pages.ts'

/**
 * Options of a dropdown.
 */
const STATES = [
  { value: 'be', label: 'Berlin' },
  { value: 'by', label: 'Bayern' },
]

/**
 * Finds a control on a page.
 *
 * @param container - Element around the page.
 * @param value - Value of the control.
 * @returns The input.
 */
function findInput(container: HTMLElement, value: string): HTMLInputElement {
  return container.querySelector<HTMLInputElement>(`input[value="${value}"]`)!
}

describe('a page whose scripts arrive after people have begun', () => {
  it('keeps all checkboxes of a group that they have changed', async () => {
    const days = ref(['montag'])
    const { container, start } = await openServerPage(
      `<DbfCheckboxGroup v-model="days" legend="Tage">
        <DbfCheckbox v-for="day in ['montag', 'dienstag', 'mittwoch']" :key="day" :value="day">
          {{ day }}
        </DbfCheckbox>
      </DbfCheckboxGroup>`,
      { days },
    )
    ;['montag', 'dienstag', 'mittwoch'].forEach((day) => findInput(container, day).click())
    start()
    await flushPromises()
    expect(days.value).toEqual(['dienstag', 'mittwoch'])
    expect(findInput(container, 'montag').checked).toBe(false)
    expect(findInput(container, 'dienstag').checked).toBe(true)
    expect(findInput(container, 'mittwoch').checked).toBe(true)
  })

  it('keeps all toggle buttons that they have switched on in a group', async () => {
    const days = ref<string[]>([])
    const { container, start } = await openServerPage(
      `<DbfCheckboxGroup v-model="days" legend="Tage">
        <DbfToggleButton value="montag">Montag</DbfToggleButton>
        <DbfToggleButton value="dienstag">Dienstag</DbfToggleButton>
      </DbfCheckboxGroup>`,
      { days },
    )
    ;['montag', 'dienstag'].forEach((day) => findInput(container, day).click())
    start()
    await flushPromises()
    expect(days.value).toEqual(['montag', 'dienstag'])
  })

  it('keeps the radio button that they have chosen instead of another', async () => {
    const place = ref('vor-ort')
    const { container, start } = await openServerPage(
      `<DbfRadioGroup v-model="place" legend="Teilnahme">
        <DbfRadioButton value="vor-ort">Vor Ort</DbfRadioButton>
        <DbfRadioButton value="video">Per Videotelefonie</DbfRadioButton>
      </DbfRadioGroup>`,
      { place },
    )
    findInput(container, 'video').click()
    start()
    await flushPromises()
    expect(place.value).toBe('video')
    expect(findInput(container, 'video').checked).toBe(true)
  })

  it.each([
    [
      'on its own',
      '<DbfSegmentedButton v-model="reply" legend="Antwort">',
      '</DbfSegmentedButton>',
    ],
    [
      'in a form',
      '<DbfRadioGroup v-model="reply" legend="Antwort"><DbfSegmentedButton>',
      '</DbfSegmentedButton></DbfRadioGroup>',
    ],
  ])('keeps the chosen segment of a segmented button %s', async (_place, start_, end) => {
    const reply = ref('email')
    const { container, start } = await openServerPage(
      `${start_}
        <DbfSegment value="email">E-Mail</DbfSegment>
        <DbfSegment value="telefon">Telefon</DbfSegment>
      ${end}`,
      { reply },
    )
    findInput(container, 'telefon').click()
    start()
    await flushPromises()
    expect(reply.value).toBe('telefon')
    expect(findInput(container, 'telefon').checked).toBe(true)
  })

  it('tells the app about a setting that they have switched, as if it happened now', async () => {
    const showsCaptions = ref(false)
    const save = vi.fn<() => void>()
    const { container, start } = await openServerPage(
      `<DbfSwitchGroup legend="Videos">
        <DbfSwitch v-model="showsCaptions" @change="save">Untertitel</DbfSwitch>
        <DbfSwitch :model-value="true" @change="save">Audiodeskription</DbfSwitch>
      </DbfSwitchGroup>`,
      { showsCaptions, save },
    )
    container.querySelector('input')!.click()
    start()
    await flushPromises()
    expect(showsCaptions.value).toBe(true)
    expect(save).toHaveBeenCalledOnce()
  })

  it('keeps a toggle button that they have switched on', async () => {
    const isBold = ref(false)
    const { container, start } = await openServerPage(
      '<DbfToggleButton v-model="isBold">Fett</DbfToggleButton>',
      { isBold },
    )
    container.querySelector('input')!.click()
    start()
    await flushPromises()
    expect(isBold.value).toBe(true)
    expect(container.querySelector('input')!.checked).toBe(true)
  })

  it('keeps the option that they have chosen in a dropdown', async () => {
    const state = ref('be')
    const { container, start } = await openServerPage(
      '<DbfDropdown v-model="state" label="Bundesland" :options />',
      { state, options: STATES },
    )
    container.querySelector('select')!.value = 'by'
    start()
    await flushPromises()
    expect(state.value).toBe('by')
    expect(container.querySelector('select')!.value).toBe('by')
  })

  it('keeps the text that they have typed', async () => {
    const name = ref('')
    const { container, start } = await openServerPage(
      '<DbfTextField v-model="name" label="Name" />',
      {
        name,
      },
    )
    container.querySelector('input')!.value = 'Anna'
    start()
    await flushPromises()
    expect(name.value).toBe('Anna')
    expect(container.querySelector('input')!.value).toBe('Anna')
  })

  it('tells the app nothing if nobody has changed anything', async () => {
    const changeAnswer = vi.fn<() => void>()
    const { start } = await openServerPage(
      `<div @change="changeAnswer">
        <DbfDropdown model-value="be" label="Bundesland" :options />
        <DbfCheckboxGroup :model-value="['montag']" legend="Tage">
          <DbfCheckbox value="montag">Montag</DbfCheckbox>
          <DbfCheckbox value="dienstag">Dienstag</DbfCheckbox>
        </DbfCheckboxGroup>
      </div>`,
      { changeAnswer, options: STATES },
    )
    start()
    await flushPromises()
    expect(changeAnswer).not.toHaveBeenCalled()
  })
})
