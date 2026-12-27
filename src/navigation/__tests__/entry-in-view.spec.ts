/**
 * Checks where a column beside the text starts, so that people see the group of the current entry, and that
 * the entry with the focus is in view.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { openRouter } from '../../__tests__/routers.ts'
import {
  EDGE,
  findNavigation,
  FRAME,
  listSeen,
  mountColumn,
  ROW,
  resizeWindow,
  useDrawnPage,
  view,
  waitForPicture,
} from './drawn-page.ts'
import { clickTitle, findGroup } from './groups.ts'

/**
 * Number of rows that people see at the start of the page.
 */
const SEEN = Math.floor((view.window - FRAME.header) / ROW)

/**
 * Chapters of a guide: a list of single links, and a list with a title that also holds groups.
 */
const CHAPTERS = `
  <DbfNavigationList title="Start">
    <DbfNavigationLink v-for="page in 6" :key="page" :to="'/start/' + page">
      Start {{ page }}
    </DbfNavigationLink>
  </DbfNavigationList>
  <DbfNavigationList title="Kapitel">
    <DbfNavigationLink v-for="page in 3" :key="page" :to="'/kapitel/' + page">
      Kapitel {{ page }}
      <template v-if="page === 3" #children>
        <DbfNavigationLink to="/kapitel/3/anhang">Anhang</DbfNavigationLink>
      </template>
    </DbfNavigationLink>
    <li v-for="(count, title) in { Sehen: 3, Hören: 6, Verstehen: 20 }" :key="title">
      <DbfNavigationGroup :title>
        <DbfNavigationLink v-for="page in count" :key="page" :to="'/' + title + '/' + page">
          {{ title }} {{ page }}
        </DbfNavigationLink>
      </DbfNavigationGroup>
    </li>
  </DbfNavigationList>
  <DbfNavigationList title="Ende">
    <DbfNavigationLink v-for="page in 20" :key="page" :to="'/ende/' + page">
      Ende {{ page }}
    </DbfNavigationLink>
  </DbfNavigationList>`

/**
 * Shows the chapters in a column beside the text.
 *
 * @param address - Address of the current page.
 * @returns The router of the app.
 */
async function openChapters(address: string) {
  const router = await openRouter(address)
  await mountColumn({ template: CHAPTERS, router })
  return router
}

/**
 * Reads which entry or title people see first and last as a whole at the start of the page.
 *
 * @returns The words of both.
 */
function readEnds(): (string | undefined)[] {
  return [listSeen()[0], listSeen().at(-1)]
}

useDrawnPage()

describe('a column beside the text', () => {
  it('starts at its beginning if people see the whole list of the current page there', async () => {
    await openChapters('/start/2')
    expect(findNavigation().scrollTop).toBe(0)
  })

  it('starts at the title of the list if people see the whole list of the current page only there', async () => {
    await openChapters('/kapitel/2')
    expect(readEnds()).toEqual(['Kapitel', 'Ende 2'])
  })

  it('takes links one level below for a part of their list', async () => {
    await openChapters('/kapitel/3/anhang')
    expect(readEnds()[0]).toBe('Kapitel')
  })

  it('starts at the title of the list if people see the whole group of the current page there', async () => {
    await openChapters('/Sehen/1')
    expect(readEnds()).toEqual(['Kapitel', 'Verstehen'])
  })

  it('starts at the title of the group if people see the whole group only there', async () => {
    await openChapters('/H%C3%B6ren/2')
    expect(readEnds()).toEqual(['Hören', 'Ende 2'])
  })

  it('goes on to the current page, with one more entry, if its group is too high', async () => {
    await openChapters('/Verstehen/15')
    expect(readEnds()).toEqual([`Verstehen ${16 - SEEN + 1}`, 'Verstehen 16'])
  })

  it('starts at the title of a group that is too high as long as people see the current page there', async () => {
    await openChapters('/Verstehen/2')
    expect(readEnds()[0]).toBe('Verstehen')
  })

  it('shows the current page also where only the scrolled page has room for it', async () => {
    view.window = FRAME.header + 10
    await openChapters('/Verstehen/15')
    const { top, bottom } = findNavigation()
      .querySelector('[aria-current="page"]')!
      .getBoundingClientRect()
    const { height } = findNavigation().getBoundingClientRect()
    expect(top).toBeGreaterThanOrEqual(FRAME.header)
    expect(bottom).toBeLessThanOrEqual(FRAME.header + height)
  })

  it('shows the last page, whose entry has room below it for that', async () => {
    await openChapters('/ende/20')
    expect(readEnds()[1]).toBe('Ende 20')
  })

  it('starts anew with another page, wherever the page is scrolled', async () => {
    const router = await openChapters('/H%C3%B6ren/2')
    view.scrollY = 900
    await router.push('/start/2')
    await flushPromises()
    expect(findNavigation().scrollTop).toBe(0)
  })

  it('starts anew with another page to which no entry of its own leads', async () => {
    const router = await openChapters('/H%C3%B6ren/2/a')
    findNavigation().scrollTop = 0
    await router.push('/H%C3%B6ren/2/b')
    await flushPromises()
    expect(readEnds()[0]).toBe('Hören')
  })

  it('stays under the pointer while the current entry is in view', async () => {
    const router = await openChapters('/H%C3%B6ren/2')
    const place = findNavigation().scrollTop
    view.hasPointer = true
    await router.push('/H%C3%B6ren/6')
    await flushPromises()
    findNavigation().scrollTop = place + 30
    await router.push('/H%C3%B6ren/3')
    await flushPromises()
    expect(findNavigation().scrollTop).toBe(place + 30)
  })

  it('does not stay under the pointer if the current entry is out of view', async () => {
    const router = await openChapters('/H%C3%B6ren/2')
    view.hasPointer = true
    await router.push('/start/2')
    await flushPromises()
    expect(findNavigation().scrollTop).toBe(0)
  })
})

describe('a column that gets its place beside the text later', () => {
  it('starts like any other', async () => {
    await openChapters('/H%C3%B6ren/2')
    await resizeWindow(false)
    findNavigation().scrollTop = 0
    await resizeWindow(true)
    expect(readEnds()[0]).toBe('Hören')
  })

  it('shows the title of the group that somebody has closed', async () => {
    await openChapters('/Verstehen/15')
    await resizeWindow(false)
    await clickTitle(findGroup('Verstehen'))
    await waitForPicture()
    await resizeWindow(true)
    expect(readEnds()[0]).toBe('Kapitel')
    expect(listSeen()).toContain('Verstehen')
  })

  it('keeps the entry with the focus in view', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await openChapters('/H%C3%B6ren/2')
    await resizeWindow(false)
    const entry = findNavigation().querySelector<HTMLElement>('a[href="/ende/20"]')!
    entry.focus()
    scrollIntoView.mockClear()
    await resizeWindow(true)
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' })
    expect(scrollIntoView.mock.contexts).toEqual([entry])
  })

  it('keeps its place when the window only changes its size', async () => {
    await openChapters('/H%C3%B6ren/2')
    findNavigation().scrollTop = 80
    await resizeWindow(true, 700)
    expect(findNavigation().scrollTop).toBe(80)
  })
})

describe('a column with the sections of the page', () => {
  /**
   * Shows the sections.
   *
   * @param section - Number of the section that people read.
   */
  async function openSections(section = ref(1)): Promise<void> {
    await mountColumn({
      template: `
        <DbfNavigationList>
          <DbfNavigationLink
            v-for="number in 30"
            :key="number"
            :to="'#' + number"
            :current="number === section ? 'section' : 'none'"
          >
            {{ number }}
          </DbfNavigationLink>
        </DbfNavigationList>`,
      state: { section },
    })
  }

  it('stays where it is while people see the section that they read', async () => {
    const section = ref(1)
    await openSections(section)
    findNavigation().scrollTop = 55
    section.value = 6
    await flushPromises()
    expect(findNavigation().scrollTop).toBe(55)
  })

  it('goes on to the section that they read, with one more', async () => {
    const section = ref(1)
    await openSections(section)
    section.value = 20
    await flushPromises()
    expect(readEnds()[1]).toBe('21')
  })

  it('goes back to the section that they read, with one more', async () => {
    const section = ref(1)
    await openSections(section)
    findNavigation().scrollTop = 20 * ROW
    section.value = 10
    await flushPromises()
    expect(readEnds()[0]).toBe('9')
  })

  it('also shows what lies lower as long as the page is at its start', async () => {
    const section = ref(1)
    await openSections(section)
    view.scrollY = 1000
    section.value = (view.window - 2 * EDGE) / ROW - 1
    await flushPromises()
    expect(findNavigation().scrollTop).toBe(0)
  })
})

describe('fonts that arrive late', () => {
  /**
   * Lets the fonts of the page arrive only when the test says so.
   *
   * @returns A function that lets them arrive.
   */
  function delayFonts(): () => Promise<void> {
    const { promise, resolve } = Promise.withResolvers()
    Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: promise } })
    return async () => {
      resolve(undefined)
      await flushPromises()
      Reflect.deleteProperty(document, 'fonts')
    }
  }

  it('let the column start anew, because entries may have got lower', async () => {
    const deliverFonts = delayFonts()
    const { header } = FRAME
    FRAME.header = 400
    await openChapters('/Verstehen/15')
    const place = findNavigation().scrollTop
    FRAME.header = header
    await deliverFonts()
    expect(findNavigation().scrollTop).toBeLessThan(place)
  })

  it.each([
    ['scrolled it', () => (findNavigation().scrollTop = 80)],
    ['put the pointer on it', () => (view.hasPointer = true)],
    ['moved the focus into it', () => findNavigation().querySelector('a')!.focus()],
  ])('leave a column alone after somebody has %s', async (_, use) => {
    const deliverFonts = delayFonts()
    const { header } = FRAME
    FRAME.header = 400
    await openChapters('/Verstehen/15')
    use()
    const place = findNavigation().scrollTop
    FRAME.header = header
    await deliverFonts()
    expect(findNavigation().scrollTop).toBe(place)
  })
})

describe('an entry with the focus', () => {
  it('comes into view as a whole when people reach it with the keyboard', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await openChapters('/start/1')
    const entry = findNavigation().querySelector('a')!
    entry.focus()
    expect(scrollIntoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' })
    expect(scrollIntoView.mock.contexts).toEqual([entry])
  })

  it('stays where it is when people click it, or else they would miss it', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    await openChapters('/start/1')
    const entry = findNavigation().querySelector('a')!
    vi.spyOn(entry, 'matches').mockReturnValue(false)
    entry.focus()
    expect(entry.matches).toHaveBeenCalledWith(':focus-visible')
    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})
