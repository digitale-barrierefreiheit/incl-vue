/**
 * Checks selection lists: their HTML, as the manual prescribes it, and their model.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'
import { letBrowserReadFocusOptions } from '../../shared/__tests__/focus-options.ts'
import {
  choose,
  describeLanguages,
  find,
  findControl,
  LANGUAGES,
  mountLanguages,
  readList,
  search,
  writeLanguages,
} from './shown-list.ts'

/**
 * Lists the values of the options that are chosen on the page.
 *
 * @returns The values in the order of the list.
 */
function listChecked(): string[] {
  return LANGUAGES.filter(({ label }) => findControl(label).checked).map(({ value }) => value)
}

describe('DbfSelectionList', () => {
  it('shows the most frequent options first and the others behind a title', () => {
    expect(
      renderExample(
        `<DbfSelectionList
          v-model="languages"
          legend="Welche Sprachen kannst du?"
          hint="Wähle alle Sprachen aus, die du kannst."
          :nouns="{ one: 'Sprache', many: 'Sprachen' }"
          :options="allLanguages"
          :first="1"
          name="sprachen" />`,
        {
          languages: ref([]),
          allLanguages: [
            { value: 'ar', label: 'Arabisch' },
            { value: 'da', label: 'Dänisch' },
            { value: 'ga', label: 'Irisch', synonyms: ['Gälisch', 'Gaeilge'] },
          ],
        },
      ),
    ).toBe(
      canonicalize(`
        <fieldset class="field-group" aria-describedby="sprachen-hint">
          <legend class="field-legend">Welche Sprachen kannst du?</legend>
          <p class="field-hint" id="sprachen-hint">Wähle alle Sprachen aus, die du kannst.</p>
          <div class="selection-list" data-one="Sprache" data-many="Sprachen">
            <div class="field selection-list-search">
              <label class="field-label" for="sprachen-suche">Sprache suchen</label>
              <input class="field-input" id="sprachen-suche" autocomplete="off" spellcheck="false">
            </div>
            <p class="selection-list-count" data-words="3 Sprachen, nichts ausgewählt">3 Sprachen, nichts ausgewählt</p>
            <p class="selection-list-title" id="sprachen-vorn">Häufige Sprachen</p>
            <div class="field-choices" role="group" aria-labelledby="sprachen-vorn">
              <label class="field-choice">
                <input class="field-checkbox" type="checkbox" name="sprachen" value="ar" aria-invalid="false">
                Arabisch
              </label>
            </div>
            <details class="disclosure">
              <summary class="disclosure-title">2 weitere Sprachen</summary>
              <div class="field-choices">
                <label class="field-choice">
                  <input class="field-checkbox" type="checkbox" name="sprachen" value="da" aria-invalid="false">
                  Dänisch
                </label>
                <label class="field-choice" data-synonyms="Gälisch Gaeilge">
                  <input class="field-checkbox" type="checkbox" name="sprachen" value="ga" aria-invalid="false">
                  Irisch
                </label>
              </div>
            </details>
            <div class="selection-list-chosen">
              <p>Schon ausgewählt:</p>
              <ul class="selection-list-chosen-names" role="list"></ul>
            </div>
            <p class="visually-hidden" role="status"></p>
          </div>
        </fieldset>`),
    )
  })

  it('has radio buttons and names nothing below the list if only one answer is possible', () => {
    expect(
      renderExample(
        `<DbfSelectionList
          v-model="talkLanguage"
          legend="In welcher Sprache hältst du deinen Vortrag?"
          hint="Wähle eine aus."
          :nouns="{ one: 'Sprache', many: 'Sprachen' }"
          :options="allLanguages"
          :first="1"
          single
          name="sprache" />`,
        {
          talkLanguage: ref(),
          allLanguages: [
            { value: 'ar', label: 'Arabisch' },
            { value: 'da', label: 'Dänisch' },
            { value: 'fi', label: 'Finnisch' },
          ],
        },
      ),
    ).toBe(
      canonicalize(`
        <fieldset
          class="field-group"
          role="radiogroup"
          aria-required="true"
          aria-invalid="false"
          aria-describedby="sprache-hint">
          <legend class="field-legend">In welcher Sprache hältst du deinen Vortrag?</legend>
          <p class="field-hint" id="sprache-hint">Wähle eine aus.</p>
          <div class="selection-list" data-one="Sprache" data-many="Sprachen">
            <div class="field selection-list-search">
              <label class="field-label" for="sprache-suche">Sprache suchen</label>
              <input class="field-input" id="sprache-suche" autocomplete="off" spellcheck="false">
            </div>
            <p class="selection-list-count" data-words="3 Sprachen">3 Sprachen</p>
            <p class="selection-list-title" id="sprache-vorn">Häufige Sprachen</p>
            <div class="field-choices" role="group" aria-labelledby="sprache-vorn">
              <label class="field-choice">
                <input class="field-radio" type="radio" name="sprache" value="ar">
                Arabisch
              </label>
            </div>
            <details class="disclosure">
              <summary class="disclosure-title">2 weitere Sprachen</summary>
              <div class="field-choices">
                <label class="field-choice">
                  <input class="field-radio" type="radio" name="sprache" value="da">
                  Dänisch
                </label>
                <label class="field-choice">
                  <input class="field-radio" type="radio" name="sprache" value="fi">
                  Finnisch
                </label>
              </div>
            </details>
            <p class="visually-hidden" role="status"></p>
          </div>
        </fieldset>`),
    )
  })

  it('puts all options into a box that scrolls, and names below it what is chosen', () => {
    expect(
      renderExample(
        `<DbfSelectionList
          v-model="criteria"
          legend="Welche Kriterien der Stufe AA prüfst du?"
          :nouns="{ one: 'Kriterium', many: 'Kriterien' }"
          :options="criteriaOfLevelAA"
          scrolls
          name="kriterien" />`,
        {
          criteria: ref(['1.2.4']),
          criteriaOfLevelAA: [
            { value: '1.2.4', label: '1.2.4 Untertitel (Live)' },
            { value: '1.4.3', label: '1.4.3 Kontrast (Minimum)', synonyms: ['Farben'] },
          ],
        },
      ).replace(/href="#[^"]+"/, 'href="#kriterien-ende"'),
    ).toBe(
      canonicalize(`
        <fieldset class="field-group">
          <legend class="field-legend">Welche Kriterien der Stufe AA prüfst du?</legend>
          <div class="selection-list selection-list-scrolling" data-one="Kriterium" data-many="Kriterien">
            <a class="selection-list-skip" href="#kriterien-ende">Kriterien überspringen</a>
            <div class="field selection-list-search">
              <label class="field-label" for="kriterien-suche">Kriterium suchen</label>
              <input class="field-input" id="kriterien-suche" autocomplete="off" spellcheck="false">
            </div>
            <p class="selection-list-count" data-words="2 Kriterien, nichts ausgewählt">2 Kriterien, 1&nbsp;ausgewählt</p>
            <div class="field-choices" tabindex="-1">
              <label class="field-choice">
                <input class="field-checkbox" type="checkbox" name="kriterien" value="1.2.4" aria-invalid="false">
                1.2.4 Untertitel (Live)
              </label>
              <label class="field-choice" data-synonyms="Farben">
                <input class="field-checkbox" type="checkbox" name="kriterien" value="1.4.3" aria-invalid="false">
                1.4.3 Kontrast (Minimum)
              </label>
            </div>
            <div class="selection-list-chosen">
              <p>Ausgewählt:</p>
              <ul class="selection-list-chosen-names" role="list"><li>1.2.4 Untertitel (Live)</li></ul>
            </div>
            <p class="visually-hidden" role="status"></p>
          </div>
        </fieldset>`),
    )
  })

  it('connects an error message with every checkbox, and says that all of them are wrong', () => {
    mountLanguages('error="Wähle mindestens eine Sprache aus." hint="Mehrere sind möglich."')
    const { id, textContent } = document.querySelector('.field-error')!
    expect(textContent).toBe('Fehler: Wähle mindestens eine Sprache aus.')
    LANGUAGES.forEach(({ label }) => {
      expect(findControl(label).getAttribute('aria-describedby')).toBe(id)
      expect(findControl(label).getAttribute('aria-invalid')).toBe('true')
    })
    const group = document.querySelector('fieldset')!
    expect(group.getAttribute('aria-describedby')).toBe(document.querySelector('.field-hint')!.id)
    expect(group.hasAttribute('aria-invalid')).toBe(false)
  })

  it('connects an error message with a group of radio buttons as a whole', () => {
    mountLanguages('single error="Wähle eine Sprache aus." hint="Nur eine ist möglich."')
    const group = document.querySelector('fieldset')!
    const [hint, error] = document.querySelectorAll('.field-hint, .field-error')
    expect(group.getAttribute('aria-describedby')).toBe(`${hint!.id} ${error!.id}`)
    expect(group.getAttribute('aria-invalid')).toBe('true')
    expect(findControl('Deutsch').hasAttribute('aria-invalid')).toBe(false)
    expect(findControl('Deutsch').hasAttribute('aria-describedby')).toBe(false)
  })

  it.each(['', 'single'])('says when an answer is optional: %s', (kind) => {
    mountLanguages(`optional ${kind}`)
    const group = document.querySelector('fieldset')!
    expect(group.querySelector('legend')!.textContent).toBe(
      'Welche Sprachen kannst du? (freiwillig)',
    )
    expect(group.hasAttribute('aria-required')).toBe(false)
  })

  it('keeps a description that the app has written, and its attributes', () => {
    mountLanguages('hint="Mehrere sind möglich." aria-describedby="fussnote" lang="de" class="own"')
    const group = document.querySelector('fieldset')!
    expect(group.getAttribute('aria-describedby')).toBe(
      `fussnote ${document.querySelector('.field-hint')!.id}`,
    )
    expect(group.lang).toBe('de')
    expect([...group.classList].toSorted()).toEqual(['field-group', 'own'])
  })

  it('sends its answer under a common name, which it finds itself if the app gives none', () => {
    mountExample(writeLanguages('single') + writeLanguages('single'), describeLanguages())
    const inputs = [...document.querySelectorAll<HTMLInputElement>('.field-radio')]
    const names = new Set(inputs.map(({ name }) => name))
    expect(inputs).toHaveLength(2 * LANGUAGES.length)
    expect(names.size).toBe(2)
    expect(names).not.toContain('')
    expect(inputs[0]!.name).toBe(inputs[LANGUAGES.length - 1]!.name)
  })

  it('does not send the words of its search', () => {
    mountLanguages()
    expect(find('.selection-list-search input').hasAttribute('name')).toBe(false)
  })
})

describe('the model of a selection list', () => {
  it('holds the values of the chosen options', async () => {
    const chosen = ref(['da'])
    mountLanguages('v-model="chosen"', { chosen })
    expect(listChecked()).toEqual(['da'])
    await choose('Englisch')
    expect(chosen.value).toEqual(['da', 'en'])
    await choose('Dänisch')
    expect(chosen.value).toEqual(['en'])
    chosen.value = ['fi']
    await nextTick()
    expect(listChecked()).toEqual(['fi'])
  })

  it('holds a single value if only one answer is possible', async () => {
    const chosen = ref('da')
    mountLanguages('v-model="chosen" single', { chosen })
    expect(listChecked()).toEqual(['da'])
    await choose('Englisch')
    expect(chosen.value).toBe('en')
    expect(listChecked()).toEqual(['en'])
  })

  it.each([
    ['', ['en']],
    ['single', 'en'],
  ])('may be empty at first: %s', async (kind, answer) => {
    const chosen = ref<unknown>()
    mountLanguages(`v-model="chosen" ${kind}`, { chosen })
    expect(listChecked()).toEqual([])
    await choose('Englisch')
    expect(chosen.value).toEqual(answer)
  })

  it('follows an app that changes its list of values', async () => {
    const chosen = ref(['da'])
    mountLanguages('v-model="chosen"', { chosen })
    chosen.value.push('fi')
    await nextTick()
    expect(listChecked()).toEqual(['da', 'fi'])
    expect(readList().count).toBe('6 Sprachen, 2\u00A0ausgewählt')
  })

  it('counts only options of the list, and leaves other values alone', async () => {
    const chosen = ref(['xx', 'da'])
    mountLanguages('v-model="chosen"', { chosen })
    expect(readList().count).toBe('6 Sprachen, 1\u00A0ausgewählt')
    await choose('Dänisch')
    expect(chosen.value).toEqual(['xx'])
  })
})

describe('the id of a selection list', () => {
  it('belongs to the first option, to which the error summary leads', () => {
    mountLanguages('id="sprachen"')
    expect(document.getElementById('sprachen')).toBe(findControl('Deutsch'))
    expect(document.querySelectorAll('.field-choice [id]')).toHaveLength(1)
  })

  it('moves to the first option that a search has found, because nothing else can take the focus', async () => {
    mountLanguages('id="sprachen"')
    await search('isch')
    expect(document.getElementById('sprachen')).toBe(findControl('Englisch'))
    await search('')
    expect(document.getElementById('sprachen')).toBe(findControl('Deutsch'))
  })

  it('moves to the search itself if that has found nothing', async () => {
    mountLanguages('id="sprachen"')
    await search('xyz')
    const field = find<HTMLInputElement>('.selection-list-search input')
    expect(document.getElementById('sprachen')).toBe(field)
    expect(field.labels![0]!.textContent).toBe('Sprache suchen')
  })
})

describe('the options of a selection list', () => {
  it('stand behind eight others unless the app wants more or fewer in front', () => {
    const languages = Array.from({ length: 10 }, (_, index) => ({
      value: `${index}`,
      label: `Sprache ${index}`,
    }))
    mountLanguages('', { languages, first: undefined })
    expect(readList().restTitle).toBe('2 weitere Sprachen')
  })

  it('begin with a title of the app, or with none for the first ones of the alphabet', async () => {
    const title = ref('In Deutschland häufig')
    mountLanguages(':first-title="title"', { title })
    expect(find('.selection-list-title').textContent).toBe('In Deutschland häufig')
    title.value = ''
    await nextTick()
    expect(find('.selection-list-title')).toBeNull()
    expect(find('.field-choices').getAttributeNames()).toEqual(['class'])
  })

  it('need no titles if there is no rest', () => {
    mountLanguages('', { first: 6 })
    expect(find('.selection-list-title')).toBeNull()
    expect(find('.field-choices').hasAttribute('role')).toBe(false)
    expect(find('details')).toBeNull()
    expect(readList().rows).toHaveLength(6)
  })

  it('take the focus of a click without any movement of the page', () => {
    mountLanguages()
    const focus = letBrowserReadFocusOptions()
    findControl('Englisch').closest('label')!.click()
    expect(focus).toHaveBeenLastCalledWith({ preventScroll: true, focusVisible: false })
  })

  it('may change', async () => {
    const languages = ref(LANGUAGES)
    mountLanguages(':model-value="[\'hu\']"', { languages })
    languages.value = LANGUAGES.slice(0, 5)
    await nextTick()
    expect(readList()).toMatchObject({
      count: '5 Sprachen, nichts ausgewählt',
      restTitle: '3 weitere Sprachen',
    })
  })

  it('stand there once each, or the console warns', () => {
    mountLanguages('', { languages: [...LANGUAGES, LANGUAGES[0]] })
    expectWarning('Every option of a selection list needs a value of its own')
  })
})
