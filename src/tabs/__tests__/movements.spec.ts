/**
 * Checks that a component hears of everything that may move one of its elements in the window.
 *
 * @module
 */
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, useTemplateRef } from 'vue'
import { useMovements } from '../movements.ts'

/**
 * Elements whose size is watched.
 */
const watched = new Set<Element>()

/**
 * Tells of another size, as a browser does before it draws the next picture.
 */
let report: () => void

/**
 * Watches the size of elements until the test reports another one.
 */
class SizeObserver {
  /**
   * Notes whom to tell.
   *
   * @param callback - Called with every other size.
   */
  constructor(callback: () => void) {
    report = callback
  }

  /**
   * Begins to watch an element.
   *
   * @param element - The element.
   */
  observe(element: Element): void {
    watched.add(element)
  }

  /**
   * Ends the watch.
   */
  disconnect(): void {
    watched.clear()
  }
}

/**
 * Called after a movement.
 */
const onMove = vi.fn()

/**
 * Component with an element that may move.
 */
const Mover = defineComponent({
  setup() {
    useMovements(useTemplateRef<HTMLElement>('element'), onMove)
  },
  template: '<div ref="element"><p id="inside">Text</p></div>',
})

/**
 * Shows the component on a page, below some of its texts.
 *
 * @returns The mounted component.
 */
function openPage(): VueWrapper {
  document.body.innerHTML = `
    <header id="header"><p id="logo">Verein</p></header>
    <main><h1 id="title">Titel</h1><div id="place"></div><p id="below">Text</p></main>`
  return mount(Mover, { attachTo: '#place' })
}

/**
 * Waits until the browser is going to draw the next picture.
 */
async function waitForPicture(): Promise<void> {
  await new Promise((resolve) => requestAnimationFrame(resolve))
}

/**
 * Lists the elements whose size is watched.
 *
 * @returns Ids of the elements in the order of the alphabet.
 */
function listWatched(): string[] {
  return [...watched].map(({ id }) => id).toSorted()
}

beforeEach(() => {
  watched.clear()
  onMove.mockClear()
  vi.stubGlobal('ResizeObserver', SizeObserver)
  return () => vi.unstubAllGlobals()
})

describe('useMovements', () => {
  it('tells when the page scrolls, and also when only a part of it does', () => {
    openPage()
    document.dispatchEvent(new Event('scroll'))
    document.querySelector('main')!.dispatchEvent(new Event('scroll'))
    expect(onMove).toHaveBeenCalledTimes(2)
  })

  it('watches the size of everything that stands before the element, at every level', () => {
    openPage()
    expect(listWatched()).toEqual(['', 'header', 'title'])
  })

  it.each([
    ['right before the element', 'h1'],
    ['at the top of the page', 'header'],
  ])('also watches what comes later: %s', async (_where, selector) => {
    openPage()
    document.querySelector(selector)!.insertAdjacentHTML('beforebegin', '<p id="notice">Neu</p>')
    await flushPromises()
    expect(listWatched()).toContain('notice')
  })

  it('tells when something before the element has another size', () => {
    openPage()
    report()
    expect(onMove).toHaveBeenCalledTimes(1)
  })

  it('looks away from the second report on until the next picture, because others may answer the same change', async () => {
    openPage()
    report()
    expect(listWatched()).toContain('title')
    report()
    expect(listWatched()).toEqual([])
    await waitForPicture()
    expect(listWatched()).toContain('title')
    report()
    expect(listWatched()).toContain('title')
  })

  it('ends also while it looks away', async () => {
    const page = openPage()
    report()
    report()
    page.unmount()
    await waitForPicture()
    expect(listWatched()).toEqual([])
  })

  it('ends when the component has gone', async () => {
    openPage().unmount()
    document.dispatchEvent(new Event('scroll'))
    document.body.insertAdjacentHTML('afterbegin', '<p>Neu</p>')
    await flushPromises()
    expect(onMove).not.toHaveBeenCalled()
    expect(listWatched()).toEqual([])
  })
})
