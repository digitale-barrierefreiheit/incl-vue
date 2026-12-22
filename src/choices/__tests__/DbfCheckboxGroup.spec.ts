/**
 * Checks groups of checkboxes and of toggle buttons: their HTML, as the manual prescribes it, and
 * their models.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Group with a question to which several answers may apply.
 */
const REASONS = `
  <DbfCheckboxGroup
    v-model="reasons"
    legend="Warum meldest du dich bei uns?"
    hint="Wähle alles aus, was zutrifft."
    :error="error"
    name="anliegen">
    <DbfCheckbox value="barriere">Ich habe eine Barriere gefunden</DbfCheckbox>
    <DbfCheckbox value="andere-form" hint="Zum Beispiel in Leichter Sprache.">
      Ich brauche einen Inhalt in einer anderen Form
    </DbfCheckbox>
  </DbfCheckboxGroup>`

describe('DbfCheckboxGroup', () => {
  it('connects its hint with the group and its error message with every checkbox', () => {
    expect(
      renderExample(REASONS, { reasons: ref([]), error: 'Wähle aus, warum du dich meldest.' }),
    ).toBe(
      canonicalize(`
        <fieldset class="field-group" aria-describedby="anliegen-hint">
          <legend class="field-legend">Warum meldest du dich bei uns?</legend>
          <p class="field-hint" id="anliegen-hint">Wähle alles aus, was zutrifft.</p>
          <p class="field-error" id="anliegen-error">Fehler: Wähle aus, warum du dich meldest.</p>
          <div class="field-choices">
            <label class="field-choice">
              <input
                class="field-checkbox"
                type="checkbox"
                name="anliegen"
                value="barriere"
                aria-invalid="true"
                aria-describedby="anliegen-error">
              <span>Ich habe eine Barriere gefunden</span>
            </label>
            <label class="field-choice">
              <input
                class="field-checkbox"
                type="checkbox"
                name="anliegen"
                value="andere-form"
                aria-invalid="true"
                aria-describedby="anliegen-error andere-form-hint">
              <span> Ich brauche einen Inhalt in einer anderen Form </span>
            </label>
            <p class="field-choice-hint" id="andere-form-hint" role="status">Zum Beispiel in Leichter Sprache.</p>
          </div>
        </fieldset>`),
    )
  })

  it('marks no checkbox as wrong or required without an error', () => {
    const group = mountExample(REASONS, { reasons: ref([]), error: undefined })
    group.findAll('input').forEach((checkbox) => {
      expect(checkbox.attributes('aria-invalid')).toBe('false')
      expect(checkbox.attributes()).not.toHaveProperty('aria-required')
    })
  })

  it('holds the values of the chosen checkboxes', async () => {
    const reasons = ref(['andere-form'])
    const group = mountExample(REASONS, { reasons, error: undefined })
    const [barrier, otherForm] = group.findAll('input')
    expect(barrier!.element.checked).toBe(false)
    expect(otherForm!.element.checked).toBe(true)
    await barrier!.setValue(true)
    expect(reasons.value).toEqual(['andere-form', 'barriere'])
    await otherForm!.setValue(false)
    expect(reasons.value).toEqual(['barriere'])
    reasons.value = []
    await nextTick()
    expect(barrier!.element.checked).toBe(false)
  })

  it('starts empty with a model that has no value yet', async () => {
    const reasons = ref<string[]>()
    const group = mountExample(REASONS, { reasons, error: undefined })
    await group.get('input').setValue(true)
    expect(reasons.value).toEqual(['barriere'])
  })

  it('lets a single checkbox carry everything that is said about the group', () => {
    expect(
      renderExample(
        `<DbfCheckboxGroup
          legend="Angaben zu Behinderung und Gesundheit"
          hint="Du kannst die Einwilligung jederzeit widerrufen."
          error="Willige ein."
          name="einwilligung">
          <DbfCheckbox v-model="consent" value="ja" hint="Nur für die Beratung.">
            Ich willige ein
          </DbfCheckbox>
        </DbfCheckboxGroup>`,
        { consent: ref(false) },
      ),
    ).toBe(
      canonicalize(`
        <fieldset class="field-group">
          <legend class="field-legend">Angaben zu Behinderung und Gesundheit</legend>
          <p class="field-hint" id="gesundheit-hint">Du kannst die Einwilligung jederzeit widerrufen.</p>
          <p class="field-error" id="gesundheit-error">Fehler: Willige ein.</p>
          <div class="field-choices">
            <label class="field-choice">
              <input
                class="field-checkbox"
                type="checkbox"
                name="einwilligung"
                value="ja"
                aria-required="true"
                aria-invalid="true"
                aria-describedby="gesundheit-hint gesundheit-error ja-hint">
              <span> Ich willige ein </span>
            </label>
            <p class="field-choice-hint" id="ja-hint" role="status">Nur für die Beratung.</p>
          </div>
        </fieldset>`),
    )
  })

  it('gives a single checkbox a model of its own', async () => {
    const consent = ref(false)
    const group = mountExample(
      `<DbfCheckboxGroup legend="Einwilligung" optional>
        <DbfCheckbox v-model="consent" value="ja">Ich willige ein</DbfCheckbox>
      </DbfCheckboxGroup>`,
      { consent },
    )
    const checkbox = group.get('input')
    expect(group.get('legend').text()).toBe('Einwilligung (freiwillig)')
    expect(checkbox.attributes()).not.toHaveProperty('aria-required')
    await checkbox.setValue(true)
    expect(consent.value).toBe(true)
  })

  it('names the reason why a checkbox is not available', () => {
    const group = mountExample(
      `<DbfCheckboxGroup v-model="requests" legend="Was beantragst du?" error="Wähle etwas aus." hint="Mehreres ist möglich.">
        <DbfCheckbox value="video">Teilnahme per Videotelefonie</DbfCheckbox>
        <DbfCheckbox value="tagesordnung" hint="Die Frist ist vorbei." disabled>
          Ergänzung der Tagesordnung
        </DbfCheckbox>
      </DbfCheckboxGroup>`,
      { requests: ref([]) },
    )
    const checkbox = group.get('input[value="tagesordnung"]')
    const reasonId = group.get('.field-choice-hint').attributes('id')
    expect(checkbox.attributes()).toHaveProperty('disabled')
    expect(checkbox.attributes('aria-describedby')).toBe(reasonId)
    expect(checkbox.attributes()).not.toHaveProperty('aria-invalid')
    expect(group.get('fieldset').attributes('aria-describedby')).toBe(
      `${group.get('.field-hint').attributes('id')} ${reasonId}`,
    )
  })

  it('gives its id to the first checkbox that people can choose', async () => {
    const isClosed = ref(true)
    const group = mountExample(
      `<DbfCheckboxGroup id="antraege" legend="Was beantragst du?" :model-value="[]">
        <DbfCheckbox value="tagesordnung" hint="Die Frist ist vorbei." :disabled="isClosed">
          Ergänzung der Tagesordnung
        </DbfCheckbox>
        <DbfCheckbox value="video">Teilnahme per Videotelefonie</DbfCheckbox>
      </DbfCheckboxGroup>`,
      { isClosed },
    )
    expect(group.get('#antraege').attributes('value')).toBe('video')
    isClosed.value = false
    await nextTick()
    expect(group.get('#antraege').attributes('value')).toBe('tagesordnung')
    expect(group.findAll('[id="antraege"]')).toHaveLength(1)
  })

  it('follows checkboxes that come and go', async () => {
    const answers = ref(['a', 'b'])
    const chosen = ref(['b'])
    const group = mountExample(
      `<DbfCheckboxGroup v-model="chosen" legend="Frage">
        <DbfCheckbox v-for="answer in answers" :key="answer" :value="answer">{{ answer }}</DbfCheckbox>
        <DbfCheckbox v-if="answers.length > 1" value="c">c</DbfCheckbox>
      </DbfCheckboxGroup>`,
      { answers, chosen },
    )
    const lastOfLoop = group.get('input[value="b"]').element
    answers.value = ['b']
    await nextTick()
    expect(group.findAll('input').map((checkbox) => checkbox.element.value)).toEqual(['b'])
    expect(group.get('input').element).toBe(lastOfLoop)
    expect(group.get('input').attributes('aria-required')).toBe('true')
  })

  it('keeps a description of a checkbox that the app has written', () => {
    const group = mountExample(
      `<DbfCheckboxGroup legend="Frage" error="Antworte." :model-value="[]">
        <DbfCheckbox value="a" aria-describedby="fussnote">A</DbfCheckbox>
        <DbfCheckbox value="b">B</DbfCheckbox>
      </DbfCheckboxGroup>`,
    )
    expect(group.get('input').attributes('aria-describedby')).toBe(
      `${group.get('.field-error').attributes('id')} fussnote`,
    )
  })

  it('leaves other elements in its slot as they are', () => {
    const group = mountExample(
      `<DbfCheckboxGroup legend="Frage" name="frage" :model-value="[]">
        <DbfCheckbox value="a">A</DbfCheckbox>
        <hr id="trennung">
        <DbfCheckbox value="b">B</DbfCheckbox>
      </DbfCheckboxGroup>`,
    )
    expect(group.get('hr').attributes()).toEqual({ id: 'trennung' })
  })

  it('warns if a checkbox is disabled without a hint', () => {
    mountExample(
      `<DbfCheckboxGroup legend="Frage" :model-value="[]">
        <DbfCheckbox value="a" disabled>A</DbfCheckbox>
        <DbfCheckbox value="b">B</DbfCheckbox>
      </DbfCheckboxGroup>`,
    )
    expectWarning('A disabled checkbox needs a `hint`')
  })
})

describe('DbfCheckboxGroup with toggle buttons', () => {
  it('sets the toggle buttons beside one another', () => {
    expect(
      renderExample(
        `<DbfCheckboxGroup
          v-model="days"
          legend="An welchen Tagen hast du Zeit?"
          hint="Wähle alle Tage aus, die passen."
          optional
          name="tage">
          <DbfToggleButton value="montag">Montag</DbfToggleButton>
          <DbfToggleButton value="mittwoch">Mittwoch</DbfToggleButton>
        </DbfCheckboxGroup>`,
        { days: ref([]) },
      ),
    ).toBe(
      canonicalize(`
        <fieldset class="field-group" aria-describedby="tage-hint">
          <legend class="field-legend">An welchen Tagen hast du Zeit? <span
            class="field-optional">(freiwillig)</span></legend>
          <p class="field-hint" id="tage-hint">Wähle alle Tage aus, die passen.</p>
          <div class="actions">
            <label class="toggle-button">
              <input
                class="toggle-button-control"
                type="checkbox"
                name="tage"
                value="montag"
                aria-invalid="false">
              <span>Montag</span>
            </label>
            <label class="toggle-button">
              <input
                class="toggle-button-control"
                type="checkbox"
                name="tage"
                value="mittwoch"
                aria-invalid="false">
              <span>Mittwoch</span>
            </label>
          </div>
        </fieldset>`),
    )
  })

  it('holds the values of the toggle buttons that are on', async () => {
    const days = ref<string[]>([])
    const group = mountExample(
      `<DbfCheckboxGroup v-model="days" legend="Tage" error="Wähle einen Tag aus.">
        <DbfToggleButton value="montag">Montag</DbfToggleButton>
        <DbfToggleButton value="mittwoch">Mittwoch</DbfToggleButton>
      </DbfCheckboxGroup>`,
      { days },
    )
    const toggleButton = group.get('input[value="mittwoch"]')
    expect(toggleButton.attributes()).toMatchObject({
      'aria-describedby': group.get('.field-error').attributes('id'),
      'aria-invalid': 'true',
    })
    await toggleButton.setValue(true)
    expect(days.value).toEqual(['mittwoch'])
  })
})
