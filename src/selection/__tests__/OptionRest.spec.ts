/**
 * Checks the options behind the title of a selection list.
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
  LANGUAGES,
  mountLanguages,
  pressRestTitle,
  readList,
  search,
  writeLanguages,
} from './shown-list.ts'

/**
 * Finds the area that the title opens.
 *
 * @returns The native element.
 */
function findArea(): HTMLDetailsElement {
  return find('details')
}

describe('the rest of a selection list', () => {
  it('opens and closes with its title', async () => {
    mountLanguages()
    expect(findArea().open).toBe(false)
    await pressRestTitle()
    expect(findArea().open).toBe(true)
    expect(readList().rows).toHaveLength(LANGUAGES.length)
    await pressRestTitle()
    expect(findArea().open).toBe(false)
  })

  it('opens only once however long people hold the Enter key', () => {
    mountLanguages()
    const held = { key: 'Enter', repeat: true, bubbles: true, cancelable: true }
    const enter = new KeyboardEvent('keydown', held)
    find('summary').dispatchEvent(enter)
    expect(enter.defaultPrevented).toBe(true)
  })

  it('shows below its closed title what is chosen, and says how much that is', () => {
    mountLanguages('v-model="chosen"', { chosen: ref(['de', 'da', 'hu']) })
    expect(readList()).toMatchObject({
      rows: ['Deutsch', 'Englisch', 'Dänisch', 'Ungarisch'],
      restTitle: '4 weitere Sprachen, 2\u00A0ausgewählt',
    })
  })

  it('does not say it while it is open, because the title could need another line then', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref(['da']) })
    await pressRestTitle()
    expect(readList().restTitle).toBe('4 weitere Sprachen')
    await choose('Finnisch')
    expect(readList().restTitle).toBe('4 weitere Sprachen')
    await pressRestTitle()
    expect(readList().restTitle).toBe('4 weitere Sprachen, 2\u00A0ausgewählt')
  })

  it('leaves the row of an option that people give up, until they have opened and closed it', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref(['da']) })
    await choose('Dänisch')
    expect(readList()).toMatchObject({
      rows: ['Deutsch', 'Englisch', 'Dänisch'],
      restTitle: '4 weitere Sprachen, 0\u00A0ausgewählt',
    })
    await pressRestTitle()
    await pressRestTitle()
    expect(readList()).toMatchObject({
      rows: ['Deutsch', 'Englisch'],
      restTitle: '4 weitere Sprachen',
    })
  })

  it('leaves the row of a radio button for which people have chosen another one', async () => {
    mountLanguages('v-model="chosen" single', { chosen: ref('da') })
    await choose('Deutsch')
    expect(readList()).toMatchObject({
      count: '6 Sprachen',
      rows: ['Deutsch', 'Englisch', 'Dänisch'],
      restTitle: '4 weitere Sprachen, 0\u00A0ausgewählt',
    })
  })

  it('follows the browser, which opens it for a search in the page', async () => {
    mountLanguages()
    findArea().open = true
    findArea().dispatchEvent(new Event('toggle'))
    await nextTick()
    await choose('Finnisch')
    expect(findArea().open).toBe(true)
    expect(readList().restTitle).toBe('4 weitere Sprachen')
  })

  it('closes after a search, for which only the list itself has opened it', async () => {
    mountLanguages()
    await search('nisch')
    findArea().dispatchEvent(new Event('toggle'))
    await search('')
    expect(findArea().open).toBe(false)
  })

  it('shows nothing below its closed title any more when a button has cleared the form', async () => {
    const state = describeLanguages({ chosen: ref(['da']) })
    mountExample(`<form>${writeLanguages('v-model="chosen"')}</form>`, state)
    document.querySelector('form')!.reset()
    await vi.waitFor(() => expect(readList().rows).toEqual(['Deutsch', 'Englisch']))
    expect(readList().restTitle).toBe('4 weitere Sprachen')
  })

  it('forgets what was chosen when it gets other options', async () => {
    const languages = ref(LANGUAGES)
    mountLanguages('v-model="chosen"', { languages, chosen: ref(['hu']) })
    languages.value = LANGUAGES.slice(0, 5)
    await nextTick()
    expect(readList()).toMatchObject({
      count: '5 Sprachen, nichts ausgewählt',
      restTitle: '3 weitere Sprachen',
    })
  })

  it('stands on the page of the server with everything that is chosen', async () => {
    const chosen = ref(['de', 'fi'])
    await openServerPage(writeLanguages('v-model="chosen"'), describeLanguages({ chosen }))
    expect(readList()).toEqual({
      count: '6 Sprachen, 2\u00A0ausgewählt',
      rows: ['Deutsch', 'Englisch', 'Finnisch'],
      restTitle: '4 weitere Sprachen, 1\u00A0ausgewählt',
      names: [],
      said: '',
    })
  })

  it('stays as people have left it before the scripts arrived', async () => {
    const chosen = ref<string[]>([])
    const { container, start } = await openServerPage(
      writeLanguages('v-model="chosen"'),
      describeLanguages({ chosen }),
    )
    findArea().open = true
    container.querySelector<HTMLInputElement>('[value="hu"]')!.checked = true
    start()
    await vi.waitFor(() => expect(chosen.value).toEqual(['hu']))
    expect(findArea().open).toBe(true)
    expect(readList().count).toBe('6 Sprachen, 1\u00A0ausgewählt')
  })

  it('is open again after a search if people have opened it before the scripts arrived', async () => {
    const { start } = await openServerPage(writeLanguages(), describeLanguages())
    findArea().open = true
    find<HTMLInputElement>('.selection-list-search input').value = 'nisch'
    start()
    await nextTick()
    expect(readList().count).toBe('2 Sprachen gefunden')
    await search('')
    expect(findArea().open).toBe(true)
  })
})

describe('the rest of a selection list in a browser that can show no part of a closed area', () => {
  beforeEach(() => {
    vi.spyOn(CSS, 'supports').mockReturnValue(false)
  })

  it('is open if something in it is chosen', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref(['da']) })
    await nextTick()
    expect(findArea().open).toBe(true)
  })

  it('is closed otherwise', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref(['de']) })
    await nextTick()
    expect(findArea().open).toBe(false)
  })

  it('stays open after a search in which people have chosen something from it', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref([]) })
    await search('dän')
    await choose('Dänisch')
    await search('')
    expect(findArea().open).toBe(true)
  })

  it('closes after a search in which people have taken back their choice', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref([]) })
    await search('dän')
    await choose('Dänisch')
    await choose('Dänisch')
    await search('')
    expect(findArea().open).toBe(false)
  })

  it('closes when people want it', async () => {
    mountLanguages('v-model="chosen"', { chosen: ref(['da']) })
    await nextTick()
    await pressRestTitle()
    expect(findArea().open).toBe(false)
    expect(readList().restTitle).toBe('4 weitere Sprachen, 1\u00A0ausgewählt')
  })
})
