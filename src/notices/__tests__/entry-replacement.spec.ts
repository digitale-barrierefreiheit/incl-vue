/**
 * Checks what happens when a notice takes the place of an entry that people have deleted, and when they take it
 * back.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Entry of a list that people can delete.
 */
interface File {
  /** Name of the file, which is also the id of its link. */
  name: string
  /** Whether a notice stands in its place. */
  isDeleted: boolean
}

/**
 * List of files in the words of the manual, with a field below it.
 */
const LIST = `
  <ul>
    <li v-for="file in files" :key="file.name">
      <DbfNotice
        v-if="file.isDeleted"
        type="success"
        :heading-level="3"
        takes-focus
        :title="\`Die Datei „\${file.name}“ ist gelöscht.\`"
      >
        Sie liegt noch 30 Tage im Papierkorb.
        <template #actions>
          <DbfButton :id="\`undo-\${file.name}\`" variant="secondary" @click="restore(file)">
            Rückgängig machen
          </DbfButton>
        </template>
      </DbfNotice>
      <template v-else>
        <a :id="file.name" :href="\`/\${file.name}\`" @click.prevent="open(file)">{{ file.name }}</a>
        <DbfButton :id="\`delete-\${file.name}\`" variant="quiet" @click="file.isDeleted = true">
          Löschen
        </DbfButton>
      </template>
    </li>
  </ul>
  <button id="delete-all" @click="files.forEach((file) => (file.isDeleted = true))">Alle löschen</button>
  <input id="search" />`

/**
 * Files in the list.
 */
let files: File[]

/**
 * What the app does when people follow the link of a file.
 */
const open = vi.fn()

/**
 * Brings a file back, as an app does it: with the focus on its title.
 *
 * @param file - File that people take back.
 */
async function restore(file: File): Promise<void> {
  file.isDeleted = false
  await nextTick()
  document.getElementById(file.name)!.focus()
}

/**
 * Shows the list.
 *
 * @returns The page with the list.
 */
function showList(): VueWrapper {
  return mountExample(LIST, { files, open, restore })
}

/**
 * Presses a button, which takes the focus as in most browsers.
 *
 * @param id - Id of the button.
 */
async function press(id: string): Promise<void> {
  const button = document.getElementById(id)!
  button.focus()
  button.click()
  await nextTick()
}

/**
 * Lists what the page has brought into view.
 *
 * @returns The class of every element to which the page has scrolled.
 */
function listScrolls(): string[] {
  const { contexts } = vi.mocked(Element.prototype.scrollIntoView).mock
  return contexts.map((element) => (element as Element).classList[0] ?? '')
}

/**
 * Lets time pass, and reads what only screen readers say then.
 *
 * @param time - Time in milliseconds.
 * @returns The words in the line of the notice.
 */
async function hearAfter(time: number): Promise<string | null> {
  vi.advanceTimersByTime(time)
  await nextTick()
  return document.querySelector('[role="status"]')!.textContent
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(Element.prototype, 'scrollIntoView')
  open.mockReset()
  files = reactive([
    { name: 'Satzung', isDeleted: false },
    { name: 'Einladung', isDeleted: false },
  ])
})

describe('a notice in the place of a deleted entry', () => {
  it('has a title that can take the focus, and a line for screen readers that is empty at first', async () => {
    showList()
    await press('delete-Einladung')
    const [notice, line] = document.querySelectorAll('li:last-child > *')
    expect(notice!.querySelector('h3')!.tabIndex).toBe(-1)
    expect(notice!.querySelector('h3')!.textContent).toBe(
      'Erledigt: Die Datei „Einladung“ ist gelöscht.',
    )
    expect(line!.outerHTML).toBe('<p class="visually-hidden" role="status"></p>')
  })

  it('gets the focus on its title and comes into view alone, because the button is gone', async () => {
    showList()
    await press('delete-Einladung')
    expect(document.activeElement).toBe(document.querySelector('h3'))
    expect(listScrolls()).toEqual(['notice-title', 'notice'])
    expect(await hearAfter(1000)).toBe('')
  })

  it('gets the focus also after a click that has given the button none, as in Safari', async () => {
    showList()
    document.getElementById('delete-Einladung')!.click()
    await nextTick()
    expect(document.activeElement).toBe(document.querySelector('h3'))
  })

  it('gets the focus but leaves the page where it is after people have scrolled', async () => {
    const page = showList()
    document.getElementById('delete-Einladung')!.click()
    await page.get('ul').trigger('wheel')
    expect(document.activeElement).toBe(document.querySelector('h3'))
    expect(listScrolls()).toEqual([])
  })

  it('gets the focus from a button beside the list that has deleted the entry', async () => {
    showList()
    await press('delete-all')
    expect(document.activeElement).toBe(document.querySelector('h3'))
  })

  it('leaves the focus on a button that people have reached, but not pressed', async () => {
    showList()
    document.getElementById('delete-Satzung')!.focus()
    document.getElementById('delete-Einladung')!.click()
    await nextTick()
    expect(document.activeElement).toBe(document.getElementById('delete-Satzung'))
  })

  it('leaves the focus in a field in which people write', async () => {
    const page = showList()
    document.getElementById('search')!.focus()
    await page.get('#search').setValue('Satz')
    files[1]!.isDeleted = true
    await nextTick()
    expect(document.activeElement).toBe(document.getElementById('search'))
  })

  it('leaves the focus where people have moved it, and tells screen readers a moment later', async () => {
    showList()
    document.getElementById('search')!.focus()
    files[1]!.isDeleted = true
    await nextTick()
    expect(document.activeElement).toBe(document.getElementById('search'))
    expect(listScrolls()).toEqual([])
    expect(await hearAfter(149)).toBe('')
    expect(await hearAfter(1)).toBe('Erledigt: Die Datei „Einladung“ ist gelöscht.')
    expect(await hearAfter(5000)).toBe('')
  })

  it('ignores the second click of a double click, on the way there and back', async () => {
    showList()
    await press('delete-Einladung')
    const undo = document.getElementById('undo-Einladung')!
    undo.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2 }))
    expect(files[1]!.isDeleted).toBe(true)
    vi.advanceTimersByTime(500)
    undo.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()
    const link = document.getElementById('Einladung')!
    expect(document.activeElement).toBe(link)
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2 }))
    expect(open).not.toHaveBeenCalled()
    vi.advanceTimersByTime(500)
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(open).toHaveBeenCalledOnce()
  })

  it('lets the next click count if it goes without anyone having pressed its button', async () => {
    showList()
    await press('delete-Einladung')
    vi.advanceTimersByTime(500)
    files[1]!.isDeleted = false
    await nextTick()
    const link = document.getElementById('Einladung')!
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    expect(open).toHaveBeenCalledOnce()
  })

  it('leaves the focus alone if it is there from the start', async () => {
    files[1]!.isDeleted = true
    showList()
    await nextTick()
    expect(document.activeElement).toBe(document.body)
    expect(await hearAfter(1000)).toBe('')
  })

  it('leaves the focus alone if it comes from the server', async () => {
    files[1]!.isDeleted = true
    const { start } = await openServerPage(LIST, { files, open, restore })
    start()
    await nextTick()
    expect(document.activeElement).toBe(document.body)
  })
})

describe('a notice that takes the focus', () => {
  it('does so as well when its model opens it, without a warning', async () => {
    const state = reactive({ isOpen: false })
    mountExample(
      `<button id="button" @click="state.isOpen = true">Leeren</button>
      <DbfNotice
        v-model:open="state.isOpen" type="success" :heading-level="2" takes-focus title="Leer."
      >Text</DbfNotice>`,
      { state },
    )
    expect(document.querySelector('[role="status"]')!.textContent).toBe('')
    document.getElementById('button')!.click()
    await nextTick()
    expect(document.activeElement).toBe(document.querySelector('h2'))
    expect(listScrolls()).toEqual(['', 'notice'])
  })

  it.each(['title="Leer."', ':heading-level="2"'])('warns if it has only %s', (attribute) => {
    mountExample(`<DbfNotice type="success" takes-focus ${attribute}>Text</DbfNotice>`)
    expectWarning('`headingLevel`')
  })
})
