/**
 * Checks switches and their groups: their HTML, as the manual prescribes it, and how people turn a
 * setting on and off.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfSwitchGroup', () => {
  it('names its topic and explains its settings', () => {
    expect(
      renderExample(
        `<DbfSwitchGroup legend="Einstellungen für Videos" hint="Sie gelten für alle Videos.">
          <DbfSwitch v-model="showsCaptions">Untertitel</DbfSwitch>
          <DbfSwitch v-model="playsAudioDescription" hint="Eine Stimme beschreibt das Bild.">
            Audiodeskription
          </DbfSwitch>
        </DbfSwitchGroup>`,
        { showsCaptions: ref(true), playsAudioDescription: ref(false) },
      ),
    ).toBe(
      canonicalize(`
        <fieldset class="field-group" aria-describedby="videos-hint">
          <legend class="field-legend">Einstellungen für Videos</legend>
          <p class="field-hint" id="videos-hint">Sie gelten für alle Videos.</p>
          <div class="field-choices">
            <label class="switch">
              <input class="switch-control" type="checkbox" role="switch">
              <span>Untertitel</span>
            </label>
            <label class="switch">
              <input
                class="switch-control"
                type="checkbox"
                role="switch"
                aria-describedby="audiodeskription-hint">
              <span> Audiodeskription </span>
            </label>
            <p class="field-choice-hint" id="audiodeskription-hint">Eine Stimme beschreibt das Bild.</p>
          </div>
        </fieldset>`),
    )
  })

  it('sets the switches at the end of the row', () => {
    const group = mountExample(`
      <DbfSwitchGroup legend="Videos" switches-at-end>
        <DbfSwitch :model-value="true">Untertitel</DbfSwitch>
      </DbfSwitchGroup>`)
    expect(group.get('fieldset > div').classes()).toEqual(['field-choices', 'switches-at-end'])
  })

  it('names the reasons why settings are not available', () => {
    const group = mountExample(`
      <DbfSwitchGroup legend="Videos" aria-describedby="fussnote">
        <DbfSwitch :model-value="true" disabled hint="Dein Gerät schaltet sie ein.">Untertitel</DbfSwitch>
        <DbfSwitch :model-value="false" hint="Eine Stimme beschreibt das Bild.">Audiodeskription</DbfSwitch>
      </DbfSwitchGroup>`)
    const reasonId = group.get('.field-choice-hint').attributes('id')
    expect(group.get('input').attributes()).toMatchObject({
      'aria-describedby': reasonId,
      disabled: '',
    })
    expect(group.get('fieldset').attributes('aria-describedby')).toBe(`fussnote ${reasonId}`)
  })

  it('warns if only some of its switches show a check mark', () => {
    mountExample(`
      <DbfSwitchGroup legend="Videos">
        <DbfSwitch :model-value="true" show-check-mark>Untertitel</DbfSwitch>
        <DbfSwitch :model-value="true">Audiodeskription</DbfSwitch>
      </DbfSwitchGroup>`)
    expectWarning('Either every switch of a group has `showCheckMark` or none.')
  })
})

describe('DbfSwitch', () => {
  /**
   * Switch with a notice for the case that its setting cannot be saved.
   */
  const CAPTIONS = `
    <DbfSwitch v-model="showsCaptions">
      Untertitel
      <template #notice>
        <DbfNotice
          v-model:open="captionsNotSaved"
          type="error"
          live="assertive"
          title="Untertitel sind weiterhin aus.">
          Versuch es noch einmal.
        </DbfNotice>
      </template>
    </DbfSwitch>`

  it('turns a setting on and off with a click and with the Enter key', async () => {
    const showsCaptions = ref(false)
    const example = mountExample('<DbfSwitch v-model="showsCaptions">Untertitel</DbfSwitch>', {
      showsCaptions,
    })
    await example.get('label').trigger('click')
    expect(showsCaptions.value).toBe(true)
    await example.get('input').trigger('keydown', { key: 'Enter' })
    expect(showsCaptions.value).toBe(false)
  })

  it('shows a check mark if the app wants one', () => {
    const example = mountExample(
      '<DbfSwitch :model-value="true" show-check-mark>Untertitel</DbfSwitch>',
    )
    expect(example.get('label').classes()).toEqual(['switch', 'switch-with-check-mark'])
  })

  it('has a region for a notice that is empty at first', () => {
    const example = mountExample(CAPTIONS, {
      showsCaptions: ref(false),
      captionsNotSaved: ref(false),
    })
    const region = example.get('label + [role="alert"]')
    expect(region.element.childElementCount).toBe(0)
    expect(region.text()).toBe('')
  })

  it('brings the notice into view as it opens', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const captionsNotSaved = ref(false)
    const example = mountExample(CAPTIONS, { showsCaptions: ref(false), captionsNotSaved })
    captionsNotSaved.value = true
    await nextTick()
    expect(example.get('[role="alert"]').text()).toContain('Untertitel sind weiterhin aus.')
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' })
    expect(scrollIntoView.mock.contexts).toEqual([example.get('.notice').element])
    captionsNotSaved.value = false
    await nextTick()
    expect(scrollIntoView).toHaveBeenCalledOnce()
  })

  it('warns if it is disabled without a hint', () => {
    mountExample('<DbfSwitch :model-value="true" disabled>Untertitel</DbfSwitch>')
    expectWarning('A disabled switch needs a `hint`')
  })
})
