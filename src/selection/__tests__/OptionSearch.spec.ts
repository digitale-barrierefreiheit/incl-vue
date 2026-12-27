/**
 * Checks what people see and hear while they search in a selection list.
 *
 * @module
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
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
 * Finds the field with the words of the search.
 *
 * @returns The field.
 */
function findField(): HTMLInputElement {
  return find('.selection-list-search input')
}

/**
 * Lets time pass, and Vue show what has changed in the meantime.
 *
 * @param milliseconds - The time.
 */
async function wait(milliseconds: number): Promise<void> {
  vi.advanceTimersByTime(milliseconds)
  await nextTick()
}

describe('the search of a selection list', () => {
  it('leaves what fits, and afterwards the list looks as before', async () => {
    mountLanguages()
    const list = readList()
    await search('nisch')
    expect(readList()).toEqual({
      count: '2 Sprachen gefunden',
      rows: ['Dänisch', 'Finnisch'],
      restTitle: '4 weitere Sprachen',
      names: [],
      said: '',
    })
    expect(document.querySelector('.selection-list')!.hasAttribute('data-searching')).toBe(true)
    await search('')
    expect(readList()).toEqual(list)
    expect(document.querySelector('.selection-list')!.hasAttribute('data-searching')).toBe(false)
  })

  it.each([
    ['dan', ['Dänisch']],
    ['GAEL', ['Irisch']],
    [' deu ', ['Deutsch']],
    ['xyz', []],
  ])('finds an option by each of its names, however people write them: %s', async (words, rows) => {
    mountLanguages()
    await search(words)
    expect(readList().rows).toEqual(rows)
  })

  it.each([
    ['dän', '1 Sprache gefunden'],
    ['xyz', 'Nichts gefunden'],
  ])('says how much fits: %s', async (words, count) => {
    mountLanguages('model-value="de" single')
    await choose('Dänisch')
    await search(words)
    expect(readList().count.startsWith(count)).toBe(true)
  })

  it('has begun as soon as there are words, even if all options fit them', async () => {
    mountLanguages('', { languages: LANGUAGES.slice(2, 4), first: 1 })
    await search('nisch')
    expect(readList()).toMatchObject({
      count: '2 Sprachen gefunden',
      rows: ['Dänisch', 'Finnisch'],
    })
  })

  it('has not begun as long as people have written nothing but space', async () => {
    mountLanguages()
    await search('  ')
    expect(readList().count).toBe('6 Sprachen, nichts ausgewählt')
  })

  it('leaves the rest open if it was before', async () => {
    mountLanguages()
    find('summary').click()
    await search('dän')
    await search('')
    expect(readList().rows).toHaveLength(6)
  })

  it('names below the list what is chosen and does not fit', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref(['hu', 'da', 'de']) })
    expect(readList().names).toEqual([])
    await search('dän')
    expect(readList()).toMatchObject({
      count: '1 Sprache gefunden',
      rows: ['Dänisch'],
      names: ['Deutsch', 'Ungarisch'],
    })
    expect(find('.selection-list-chosen p').textContent).toBe('Schon ausgewählt:')
    await choose('Dänisch')
    expect(readList()).toMatchObject({ rows: ['Dänisch'], names: ['Deutsch', 'Ungarisch'] })
  })

  it('leaves a chosen radio button in the list, and names it above', async () => {
    mountLanguages('v-model="chosen" single', { chosen: ref('de') })
    await search('nisch')
    expect(readList()).toMatchObject({
      count: '2 Sprachen gefunden, ausgewählt ist Deutsch',
      rows: ['Deutsch', 'Dänisch', 'Finnisch'],
      names: undefined,
    })
  })

  it('moves no row when people choose another radio button', async () => {
    mountLanguages('v-model="chosen" single', { chosen: ref('de') })
    await search('nisch')
    await choose('Finnisch')
    expect(readList()).toMatchObject({
      count: '2 Sprachen gefunden',
      rows: ['Deutsch', 'Dänisch', 'Finnisch'],
    })
    expect(find('.selection-list-count').dataset.words).toBe(
      '2 Sprachen gefunden, ausgewählt ist Deutsch',
    )
    await search('dänisch')
    expect(readList()).toMatchObject({
      count: '1 Sprache gefunden, ausgewählt ist Finnisch',
      rows: ['Dänisch', 'Finnisch'],
    })
  })

  it('does not send the form with the Enter key, because the list already shows what fits', () => {
    mountLanguages()
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    findField().dispatchEvent(enter)
    expect(enter.defaultPrevented).toBe(true)
  })

  it('follows every letter, also while a keyboard composes a word', async () => {
    mountLanguages()
    findField().dispatchEvent(new CompositionEvent('compositionstart'))
    await search('fin')
    expect(readList().rows).toEqual(['Finnisch'])
  })

  it('takes over the words that people have written before the scripts arrived', async () => {
    const { container, start } = await openServerPage(writeLanguages(), describeLanguages())
    container.querySelector<HTMLInputElement>('.selection-list-search input')!.value = 'fin'
    start()
    await nextTick()
    expect(findField().value).toBe('fin')
    expect(readList().rows).toEqual(['Finnisch'])
  })

  it('ends when an error message appears, whose link may lead to an option that is missing', async () => {
    const error = ref<string>()
    mountLanguages(':error="error"', { error })
    await search('dän')
    error.value = 'Wähle mindestens eine Sprache aus.'
    await nextTick()
    expect(findField().value).toBe('')
    expect(readList().rows).toEqual(['Deutsch', 'Englisch'])
    await search('dän')
    error.value = undefined
    await nextTick()
    expect(findField().value).toBe('dän')
  })
})

describe('the number of found options', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  /**
   * Shows a list and lets a moment pass: Vue ignores an event from the millisecond in which a component has
   * begun to listen.
   *
   * @param attributes - Further attributes of the list.
   * @param state - Further state of the app.
   */
  async function openList(attributes?: string, state?: Record<string, unknown>): Promise<void> {
    mountLanguages(attributes, state)
    await wait(1)
  }

  it('is read out when people have written nothing for a while, and only once', async () => {
    await openList()
    await search('n')
    await wait(1499)
    await search('nisch')
    await wait(1499)
    expect(readList().said).toBe('')
    await wait(1)
    expect(readList().said).toBe('2 Sprachen gefunden')
    await wait(5000)
    expect(readList().said).toBe('')
  })

  it('is read out as the line above the list says it then', async () => {
    await openList('v-model="chosen" single', { chosen: ref('de') })
    await search('nisch')
    await wait(500)
    await choose('Dänisch')
    await wait(1000)
    expect(readList().said).toBe('2 Sprachen gefunden')
  })

  it('is no longer there as soon as people choose something, and the choice says nothing', async () => {
    await openList('v-model="chosen" single', { chosen: ref('de') })
    await search('nisch')
    await wait(1500)
    expect(readList().said).toBe('2 Sprachen gefunden, ausgewählt ist Deutsch')
    await choose('Dänisch')
    expect(readList().said).toBe('')
    await wait(10_000)
    expect(readList().said).toBe('')
  })

  it('is not read out any more when an error message has ended the search', async () => {
    const error = ref<string>()
    await openList(':error="error"', { error })
    await search('dän')
    error.value = 'Wähle mindestens eine Sprache aus.'
    await nextTick()
    await wait(1500)
    expect(readList().said).toBe('')
  })
})

describe('a selection list in a form that a button clears', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  /**
   * Shows a list in a form and clears the form after a search and a choice.
   *
   * @param list - Template of the list.
   * @param state - State of the app.
   */
  async function clearForm(list: string, state: Record<string, unknown>): Promise<void> {
    mountExample(`<form>${list}</form>`, describeLanguages(state))
    await search('nisch')
    await choose('Dänisch')
    document.querySelector('form')!.reset()
    await wait(0)
  }

  it('shows the whole list again, without an answer', async () => {
    const chosen = ref<string[]>([])
    await clearForm(writeLanguages('v-model="chosen"'), { chosen })
    expect(findField().value).toBe('')
    expect(chosen.value).toEqual([])
    expect(readList()).toEqual({
      count: '6 Sprachen, nichts ausgewählt',
      rows: ['Deutsch', 'Englisch'],
      restTitle: '4 weitere Sprachen',
      names: [],
      said: '',
    })
  })

  it('has no answer either if people can give only one', async () => {
    const chosen = ref('')
    await clearForm(writeLanguages('v-model="chosen" single'), { chosen })
    expect(chosen.value).toBe('')
    expect(findControl('Dänisch').checked).toBe(false)
  })

  it('has the answer again that the server has shown', async () => {
    const chosen = ref(['fi'])
    const page = `<form>${writeLanguages('v-model="chosen"')}</form>`
    const { container, start } = await openServerPage(page, describeLanguages({ chosen }))
    start()
    await choose('Deutsch')
    await choose('Finnisch')
    expect(chosen.value).toEqual(['de'])
    container.querySelector('form')!.reset()
    await wait(0)
    expect(chosen.value).toEqual(['fi'])
    expect(readList()).toMatchObject({
      count: '6 Sprachen, 1\u00A0ausgewählt',
      rows: ['Deutsch', 'Englisch', 'Finnisch'],
    })
  })

  it('keeps the answer if an app prevents that, also as the last one that hears of it', async () => {
    const chosen = ref(['hu'])
    const form = `<form>${writeLanguages('v-model="chosen"')}</form>`
    mountExample(`<div @reset.prevent>${form}</div>`, describeLanguages({ chosen }))
    document.querySelector('form')!.reset()
    await wait(0)
    expect(chosen.value).toEqual(['hu'])
  })

  it('leaves the answer to an app that clears it itself', async () => {
    const chosen = ref(['hu'])
    mountExample(
      `<form @reset.prevent="chosen = ['de']">${writeLanguages('v-model="chosen"')}</form>`,
      describeLanguages({ chosen }),
    )
    await search('nisch')
    document.querySelector('form')!.reset()
    await wait(0)
    expect(chosen.value).toEqual(['de'])
    expect(readList().count).toBe('6 Sprachen, 1\u00A0ausgewählt')
  })

  it('forgets the form when it leaves the page', async () => {
    const isThere = ref(true)
    const page = `<form>${writeLanguages('v-if="isThere"')}</form>`
    mountExample(page, describeLanguages({ isThere }))
    const form = document.querySelector('form')!
    form.reset()
    isThere.value = false
    await nextTick()
    await expect(wait(0)).resolves.toBeUndefined()
    form.reset()
    await expect(wait(0)).resolves.toBeUndefined()
  })
})
