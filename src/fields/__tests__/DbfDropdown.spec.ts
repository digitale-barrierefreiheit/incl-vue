/**
 * Checks the dropdown: its HTML, as the manual prescribes it, its model and the Tab key in its list.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'
import type { DbfOption } from '../option.ts'

/**
 * Days of a week as the examples offer them.
 */
const DAYS: DbfOption[] = [
  { value: 'mo', label: 'Montag' },
  { value: 'mi', label: 'Mittwoch', disabled: true },
  { value: 'do', label: 'Donnerstag' },
]

describe('DbfDropdown', () => {
  it('offers its options below “Bitte wählen”', () => {
    expect(
      renderExample(
        `<DbfDropdown
          id="wochentag"
          label="Welcher Wochentag passt dir am besten?"
          :options="days"
          name="wochentag" />`,
        { days: DAYS },
      ),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="wochentag">Welcher Wochentag passt dir am besten?</label>
          <div class="field-dropdown">
            <select
              class="field-dropdown-control"
              id="wochentag"
              name="wochentag"
              data-size="17"
              aria-required="true"
              aria-invalid="false">
              <option value="" selected>Bitte wählen</option>
              <option value="mo">Montag</option>
              <option value="mi" disabled>Mittwoch</option>
              <option value="do">Donnerstag</option>
            </select>
          </div>
        </div>`),
    )
  })

  it('shows its hint and its error message', () => {
    const dropdown = mountExample(
      `<DbfDropdown id="tag" label="Tag" :options="days" hint="Ein Werktag." error="Wähle einen Tag." />`,
      { days: DAYS },
    )
    expect(dropdown.get('#tag-error').text()).toBe('Fehler: Wähle einen Tag.')
    expect(dropdown.get('select').attributes()).toMatchObject({
      'aria-describedby': 'tag-hint tag-error',
      'aria-invalid': 'true',
    })
  })

  it('is as wide as its longest option', () => {
    const dropdown = mountExample('<DbfDropdown label="Land" :options="states" />', {
      states: [{ value: 'MV', label: 'Mecklenburg-Vorpommern' }],
    })
    expect(dropdown.get('select').attributes('data-size')).toBe('27')
  })

  it('shows a setting without “Bitte wählen” and without asking for an answer', () => {
    const dropdown = mountExample(
      '<DbfDropdown model-value="mo" label="Tag" :options="days" setting optional />',
      { days: DAYS },
    )
    const select = dropdown.get('select')
    expect(dropdown.findAll('option').map((option) => option.text())).toEqual([
      'Montag',
      'Mittwoch',
      'Donnerstag',
    ])
    expect(select.attributes('data-size')).toBe('15')
    expect(select.attributes()).not.toHaveProperty('aria-required')
    expect(select.attributes('aria-invalid')).toBe('false')
    expect(dropdown.find('.field-optional').exists()).toBe(false)
  })

  it('warns if it is disabled without a hint', () => {
    mountExample('<DbfDropdown label="Tag" :options="days" disabled />', { days: DAYS })
    expectWarning('needs a `hint` that says why')
  })

  it('writes the chosen option into the model and shows what the model holds', async () => {
    const day = ref('')
    const dropdown = mountExample('<DbfDropdown v-model="day" label="Tag" :options="days" />', {
      day,
      days: DAYS,
    })
    const select = dropdown.get('select')
    expect(select.element.value).toBe('')
    await select.setValue('do')
    expect(day.value).toBe('do')
    day.value = 'mo'
    await dropdown.vm.$nextTick()
    expect(select.element.value).toBe('mo')
  })

  it('shows the chosen option when the options arrive after the choice', async () => {
    const days = ref<DbfOption[]>([])
    const dropdown = mountExample('<DbfDropdown model-value="do" label="Tag" :options="days" />', {
      days,
    })
    days.value = DAYS
    await dropdown.vm.$nextTick()
    expect(dropdown.get('select').element.value).toBe('do')
  })

  it('takes the option with the focus when people move on with the Tab key', async () => {
    const day = ref('mo')
    const change = vi.fn()
    const dropdown = mountExample(
      '<DbfDropdown v-model="day" label="Tag" :options="days" @change="change" />',
      { change, day, days: DAYS },
    )
    await dropdown.get('option[value="do"]').trigger('keydown', { key: 'Tab' })
    expect(day.value).toBe('do')
    expect(change).toHaveBeenCalledOnce()
  })

  it.each([
    ['another key', { key: 'ArrowDown' }],
    ['a shortcut of the browser', { key: 'Tab', ctrlKey: true }],
  ])('leaves %s to the browser', async (_name, key) => {
    const day = ref('mo')
    const dropdown = mountExample('<DbfDropdown v-model="day" label="Tag" :options="days" />', {
      day,
      days: DAYS,
    })
    await dropdown.get('option[value="do"]').trigger('keydown', key)
    expect(day.value).toBe('mo')
  })

  it('changes nothing when the Tab key leaves the closed dropdown', async () => {
    const change = vi.fn()
    const dropdown = mountExample(
      '<DbfDropdown model-value="mo" label="Tag" :options="days" @change="change" />',
      { change, days: DAYS },
    )
    await dropdown.get('select').trigger('keydown', { key: 'Tab' })
    await dropdown.get('option[value="mo"]').trigger('keydown', { key: 'Tab' })
    expect(change).not.toHaveBeenCalled()
  })
})
