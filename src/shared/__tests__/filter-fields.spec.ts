/**
 * Checks fields in a filter: nobody has to fill them in, and none of them says so.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { defineComponent, ref, type App } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { beginFilter } from '../filter-fields.ts'

/**
 * Fields and groups that ask for an answer outside of a filter. In the place of the star, apps write further props.
 */
const FIELDS = {
  DbfTextField: '<DbfTextField * model-value="" label="Name" />',
  DbfDropdown: '<DbfDropdown * model-value="" label="Stufe" :options="options" />',
  DbfRadioGroup: `
    <DbfRadioGroup * model-value="" legend="Stufe">
      <DbfRadioButton value="a">A</DbfRadioButton>
      <DbfRadioButton value="aa">AA</DbfRadioButton>
    </DbfRadioGroup>`,
  DbfCheckboxGroup: `
    <DbfCheckboxGroup * :model-value="[]" legend="Stufe">
      <DbfCheckbox value="a">Nur A</DbfCheckbox>
    </DbfCheckboxGroup>`,
  DbfSelectionList: `
    <DbfSelectionList
      *
      model-value=""
      single
      scrolls
      legend="Stufe"
      :options="options"
      :nouns="{ one: 'Stufe', many: 'Stufen' }" />`,
}

/**
 * Lets the templates of an app put a field into `<TheFilter>`.
 *
 * @param app - App that shows the field.
 */
function installFilter(app: App): void {
  const filter = defineComponent({ setup: beginFilter, template: '<div><slot /></div>' })
  app.component('TheFilter', filter)
}

/**
 * Shows a field on a page.
 *
 * @param template - Template of the field.
 * @returns The HTML of the page.
 */
function showField(template: string): string {
  const options = ref([
    { value: 'a', label: 'A' },
    { value: 'aa', label: 'AA' },
  ])
  return mountExample(template, { options }, [installFilter]).html()
}

describe('beginFilter', () => {
  describe.each(Object.entries(FIELDS))('with %s', (_name, field) => {
    it('keeps the field from asking for an answer', () => {
      const question = field.replace('*', '')
      expect(showField(question)).toContain('aria-required="true"')
      expect(showField(`<TheFilter>${question}</TheFilter>`)).not.toContain('aria-required')
    })

    it('keeps the field from saying that it may stay empty', () => {
      const question = field.replace('*', 'optional')
      expect(showField(question)).toContain('(freiwillig)')
      expect(showField(`<TheFilter>${question}</TheFilter>`)).not.toContain('(freiwillig)')
    })
  })
})
