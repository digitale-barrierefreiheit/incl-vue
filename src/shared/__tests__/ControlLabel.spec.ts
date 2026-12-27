/**
 * Checks when the label of a choice stands in an element of its own.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { mountExample, renderExample } from '../../__tests__/examples.ts'

/**
 * Choices that stand on their own or in a group, each with a label of plain text and one with a word
 * in another language.
 */
const CHOICES = {
  DbfCheckbox: `
    <DbfCheckboxGroup legend="Was brauchst du?">
      <DbfCheckbox>Untertitel</DbfCheckbox>
      <DbfCheckbox><span lang="en">Closed Captions</span> auf Deutsch</DbfCheckbox>
    </DbfCheckboxGroup>`,
  DbfRadioButton: `
    <DbfRadioGroup legend="Was brauchst du?">
      <DbfRadioButton value="deutsch">Untertitel</DbfRadioButton>
      <DbfRadioButton value="englisch"><span lang="en">Closed Captions</span> auf Deutsch</DbfRadioButton>
    </DbfRadioGroup>`,
  DbfSwitch: `
    <DbfSwitchGroup legend="Videos">
      <DbfSwitch :model-value="false">Untertitel</DbfSwitch>
      <DbfSwitch :model-value="false"><span lang="en">Closed Captions</span> auf Deutsch</DbfSwitch>
    </DbfSwitchGroup>`,
  DbfSegment: `
    <DbfSegmentedButton legend="Text im Video">
      <DbfSegment value="deutsch">Untertitel</DbfSegment>
      <DbfSegment value="englisch"><span lang="en">Closed Captions</span> auf Deutsch</DbfSegment>
    </DbfSegmentedButton>`,
  DbfToggleButton: `
    <DbfToggleButton>Untertitel</DbfToggleButton>
    <DbfToggleButton><span lang="en">Closed Captions</span> auf Deutsch</DbfToggleButton>`,
}

describe.each(Object.entries(CHOICES))('Label of a %s', (_name, template) => {
  it('stands alone as plain text, so that Chrome gives it to screen readers once', () => {
    const [label] = mountExample(template).findAll('label')
    expect(label!.text()).toBe('Untertitel')
    expect(label!.find('span').exists()).toBe(false)
  })

  it('stands in an element of its own if it is more than text', () => {
    const [, label] = mountExample(template).findAll('label')
    expect(label!.get('input + span').html({ raw: true })).toBe(
      '<span><span lang="en">Closed Captions</span> auf Deutsch</span>',
    )
  })
})

describe('Label that an app composes', () => {
  it('counts as plain text as long as it holds nothing else', () => {
    expect(
      renderExample(
        `<DbfToggleButton>
          Termine <template v-if="isPast">von gestern</template><!-- die von morgen fehlen -->
        </DbfToggleButton>`,
        { isPast: true },
      ),
    ).not.toContain('<span>')
  })
})
