/**
 * Checks segmented buttons on their own and in a form: their HTML, as the manual prescribes it, their
 * model and the hints of segments that are not available.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { standInForPopovers } from '../../__tests__/popovers.ts'
import { readTooltip } from '../../__tests__/tooltips.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfSegmentedButton', () => {
  it('is a group of radio buttons with a legend', () => {
    expect(
      renderExample(
        `<DbfSegmentedButton v-model="view" legend="Termine zeigen als" name="ansicht">
          <DbfSegment value="liste">Liste</DbfSegment>
          <DbfSegment value="kalender">Kalender</DbfSegment>
        </DbfSegmentedButton>`,
        { view: ref('liste') },
      ),
    ).toBe(
      canonicalize(`
        <fieldset class="segmented-button" role="radiogroup">
          <legend>Termine zeigen als</legend>
          <label class="segment">
            <input class="segment-control" type="radio" name="ansicht" value="liste">
            Liste
          </label>
          <label class="segment">
            <input class="segment-control" type="radio" name="ansicht" value="kalender">
            Kalender
          </label>
        </fieldset>
        <div role="status" class="visually-hidden"></div>`),
    )
  })

  it('holds the value of the chosen segment', async () => {
    const view = ref('liste')
    const example = mountExample(
      `<DbfSegmentedButton v-model="view" legend="Termine zeigen als">
        <DbfSegment value="liste">Liste</DbfSegment>
        <DbfSegment value="kalender">Kalender</DbfSegment>
      </DbfSegmentedButton>`,
      { view },
    )
    const [list, calendar] = example.findAll('input')
    expect(list!.element.checked).toBe(true)
    await calendar!.trigger('keydown', { key: 'Enter' })
    expect(view.value).toBe('kalender')
    expect(list!.element.checked).toBe(false)
    expect(list!.element.name).toBeTruthy()
    expect(list!.element.name).toBe(calendar!.element.name)
  })

  it('makes all segments as wide as the widest', () => {
    const example = mountExample(`
      <DbfSegmentedButton legend="Zeitraum" equal-width model-value="tag">
        <DbfSegment value="tag">Tag</DbfSegment>
        <DbfSegment value="woche">Woche</DbfSegment>
      </DbfSegmentedButton>`)
    expect(example.findAll('fieldset > .segmented-button-equal > .segment')).toHaveLength(2)
  })

  it('stays in one row on most smartphones if all its words are short', () => {
    const example = mountExample(`
      <DbfSegmentedButton legend="Zeitraum" short-words model-value="tag">
        <DbfSegment value="tag">Tag</DbfSegment>
        <DbfSegment value="woche">Woche</DbfSegment>
      </DbfSegmentedButton>`)
    expect(example.get('fieldset').classes()).toEqual([
      'segmented-button',
      'segmented-button-short-words',
    ])
  })

  it('hides its legend and its check mark if the app wants it', () => {
    const example = mountExample(`
      <DbfSegmentedButton legend="Zeitraum" hide-legend hide-check-mark model-value="tag">
        <DbfSegment value="tag">Tag</DbfSegment>
        <DbfSegment value="woche">Woche</DbfSegment>
      </DbfSegmentedButton>`)
    expect(example.get('legend').classes()).toEqual(['visually-hidden'])
    expect(example.get('fieldset').classes()).toContain('segmented-button-without-check-mark')
  })

  it('keeps the labels of its segments for screen readers when only symbols are visible', () => {
    const example = mountExample(`
      <DbfSegmentedButton legend="Darstellung" model-value="hell">
        <DbfSegment value="hell" icon="color-scheme-light" hide-label>Hell</DbfSegment>
        <DbfSegment value="dunkel" icon="color-scheme-dark" hide-label>Dunkel</DbfSegment>
      </DbfSegmentedButton>`)
    expect(example.get('.segment').html({ raw: true })).toContain(
      '<span class="icon icon-color-scheme-light" aria-hidden="true"></span><span class="visually-hidden">Hell</span>',
    )
  })

  describe('in a browser that knows popovers', () => {
    standInForPopovers()

    it('shows the label of a segment to everyone who points at a symbol without a word', () => {
      const example = mountExample(`
        <DbfSegmentedButton legend="Darstellung" model-value="hell">
          <DbfSegment value="hell" icon="color-scheme-light" hide-label>Hell</DbfSegment>
        </DbfSegmentedButton>`)
      expect(readTooltip(example.get('label').element)).toBe('Hell')
    })
  })

  it('says why a segment is not available', () => {
    expect(
      renderExample(`
        <DbfSegmentedButton legend="Zeitraum" name="zeitraum" model-value="woche">
          <DbfSegment value="woche">Woche</DbfSegment>
          <DbfSegment value="monat" disabled hint="Die Termine werden noch geladen.">Monat</DbfSegment>
        </DbfSegmentedButton>`),
    ).toBe(
      canonicalize(`
        <fieldset class="segmented-button" role="radiogroup" aria-describedby="monat-hint">
          <legend>Zeitraum</legend>
          <label class="segment">
            <input class="segment-control" type="radio" name="zeitraum" value="woche">
            Woche
          </label>
          <label class="segment">
            <input
              class="segment-control"
              type="radio"
              name="zeitraum"
              value="monat"
              disabled
              aria-describedby="monat-hint">
            Monat
          </label>
        </fieldset>
        <div role="status"><p id="monat-hint">Die Termine werden noch geladen.</p></div>`),
    )
  })

  it('names a reason once that several segments share', () => {
    const example = mountExample(`
      <DbfSegmentedButton legend="Zeitraum" model-value="tag">
        <DbfSegment value="tag">Tag</DbfSegment>
        <DbfSegment value="woche" disabled hint="Es lädt noch.">Woche</DbfSegment>
        <DbfSegment value="monat" disabled hint="Es lädt noch.">Monat</DbfSegment>
      </DbfSegmentedButton>`)
    const hintId = example.get('[role="status"] p').attributes('id')
    expect(example.findAll('[role="status"] p')).toHaveLength(1)
    expect(example.get('fieldset').attributes('aria-describedby')).toBe(hintId)
    example.findAll('input:disabled').forEach((segment) => {
      expect(segment.attributes('aria-describedby')).toBe(hintId)
    })
  })

  it('tells screen readers through the same region when the reason is gone', async () => {
    const isLoading = ref(true)
    const example = mountExample(
      `<DbfSegmentedButton legend="Zeitraum" model-value="woche">
        <DbfSegment value="woche">Woche</DbfSegment>
        <DbfSegment
          value="monat"
          :disabled="isLoading"
          :hint="isLoading ? 'Die Termine werden noch geladen.' : 'Die Termine sind geladen.'">
          Monat
        </DbfSegment>
      </DbfSegmentedButton>`,
      { isLoading },
    )
    const region = example.get('[role="status"]').element
    isLoading.value = false
    await nextTick()
    expect(example.get('[role="status"]').element).toBe(region)
    expect(region.textContent).toBe('Die Termine sind geladen.')
    expect(example.get('fieldset').attributes()).not.toHaveProperty('aria-describedby')
  })

  it('says why nobody can choose at the moment', () => {
    const example = mountExample(`
      <DbfSegmentedButton
        legend="Zeitraum"
        disabled
        hint="Es gibt keine Verbindung."
        model-value="tag"
        aria-describedby="fussnote">
        <DbfSegment value="tag">Tag</DbfSegment>
        <DbfSegment value="woche" aria-describedby="anmerkung">Woche</DbfSegment>
      </DbfSegmentedButton>`)
    const reasonId = example.get('[role="status"] p').attributes('id')
    expect(example.get('fieldset').attributes()).toMatchObject({
      'aria-describedby': `fussnote ${reasonId}`,
      disabled: '',
    })
    expect(
      example.findAll('input').map((segment) => segment.attributes('aria-describedby')),
    ).toEqual([reasonId, `${reasonId} anmerkung`])
  })
})

describe('DbfSegmentedButton in a form', () => {
  /**
   * Question in a form that two segments answer.
   */
  const REPLY = `
    <DbfRadioGroup
      id="antwort"
      v-model="reply"
      legend="Wie sollen wir dir antworten?"
      :error="error"
      name="antwort">
      <DbfSegmentedButton>
        <DbfSegment value="email" icon="mail">E-Mail</DbfSegment>
        <DbfSegment value="telefon" icon="phone" :disabled="isClosed" :hint="hint">Telefon</DbfSegment>
      </DbfSegmentedButton>
    </DbfRadioGroup>`

  it('leaves the question, the name and the error message to its group', () => {
    expect(
      renderExample(REPLY, {
        reply: ref(),
        error: 'Wähle aus, wie wir dir antworten sollen.',
        isClosed: false,
        hint: undefined,
      }),
    ).toBe(
      canonicalize(`
        <fieldset
          class="field-group"
          role="radiogroup"
          aria-required="true"
          aria-invalid="true"
          aria-describedby="antwort-error">
          <legend class="field-legend">Wie sollen wir dir antworten?</legend>
          <p class="field-error" id="antwort-error">Fehler: Wähle aus, wie wir dir antworten sollen.</p>
          <div class="segmented-button">
            <label class="segment">
              <input class="segment-control" type="radio" name="antwort" value="email">
              <span class="icon icon-mail" aria-hidden="true"></span>
              E-Mail
            </label>
            <label class="segment">
              <input class="segment-control" type="radio" name="antwort" value="telefon">
              <span class="icon icon-phone" aria-hidden="true"></span>
              Telefon
            </label>
          </div>
          <div role="status" class="visually-hidden"></div>
        </fieldset>`),
    )
  })

  it('answers through the model of its group', async () => {
    const reply = ref<string>()
    const example = mountExample(REPLY, {
      reply,
      error: undefined,
      isClosed: false,
      hint: undefined,
    })
    await example.get('input[value="telefon"]').setValue(true)
    expect(reply.value).toBe('telefon')
  })

  it('leads the error summary to its first segment', () => {
    const example = mountExample(REPLY, {
      reply: ref(),
      error: undefined,
      isClosed: false,
      hint: undefined,
    })
    expect(example.get('#antwort').attributes('value')).toBe('email')
    expect(example.findAll('[id="antwort"]')).toHaveLength(1)
  })

  it('lets its group name the reasons why segments are not available', async () => {
    const example = mountExample(REPLY, {
      reply: ref('email'),
      error: 'Wähle aus.',
      isClosed: true,
      hint: 'Das Telefon ist nicht besetzt.',
    })
    await nextTick()
    expect(example.get('fieldset').attributes('aria-describedby')).toBe(
      [example.get('[role="status"] p'), example.get('.field-error')]
        .map((element) => element.attributes('id'))
        .join(' '),
    )
  })

  it('disables every segment itself, because its group is the fieldset', () => {
    const example = mountExample(`
      <DbfRadioGroup legend="Wie sollen wir dir antworten?">
        <DbfSegmentedButton disabled hint="Es gibt keine Verbindung.">
          <DbfSegment value="email">E-Mail</DbfSegment>
          <DbfSegment value="telefon">Telefon</DbfSegment>
        </DbfSegmentedButton>
      </DbfRadioGroup>`)
    expect(example.findAll('input:disabled')).toHaveLength(2)
    expect(example.get('.segmented-button').attributes()).toEqual({ class: 'segmented-button' })
  })
})

describe('DbfSegmentedButton that is used in a wrong way', () => {
  it('warns without a legend', () => {
    mountExample(`
      <DbfSegmentedButton model-value="a"><DbfSegment value="a">A</DbfSegment></DbfSegmentedButton>`)
    expectWarning('A segmented button needs a `legend`')
  })

  it.each([
    ['button', '<DbfSegment value="a">A</DbfSegment>', 'disabled'],
    ['segment', '<DbfSegment value="b" disabled>B</DbfSegment>', ''],
  ])('warns if a %s is disabled without a hint', (_part, segment, attribute) => {
    mountExample(`
      <DbfSegmentedButton legend="Frage" model-value="a" ${attribute}>${segment}</DbfSegmentedButton>`)
    expectWarning('needs a `hint` that says why')
  })

  it('warns if the chosen segment alone is disabled', () => {
    mountExample(`
      <DbfSegmentedButton legend="Frage" model-value="a">
        <DbfSegment value="a" disabled hint="Geht nicht.">A</DbfSegment>
        <DbfSegment value="b">B</DbfSegment>
      </DbfSegmentedButton>`)
    expectWarning('The chosen segment is the one that is disabled')
  })

  it('warns if only some segments have a symbol', () => {
    mountExample(`
      <DbfSegmentedButton legend="Frage" model-value="a">
        <DbfSegment value="a" icon="mail">A</DbfSegment>
        <DbfSegment value="b">B</DbfSegment>
      </DbfSegmentedButton>`)
    expectWarning('Either every segment of a segmented button has an `icon` or none.')
  })

  it('refuses segments outside of it', () => {
    expect(() => mountExample('<DbfSegment value="a">A</DbfSegment>')).toThrow(
      'a segment a `DbfSegmentedButton`',
    )
    expectWarning('Invalid vnode type')
  })
})
