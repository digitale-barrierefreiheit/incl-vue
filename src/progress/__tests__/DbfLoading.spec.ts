/**
 * Checks the loading sign in the course of time: what everyone sees, and what only screen readers say.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

/**
 * What the app tells the loading sign.
 */
let state: {
  /** Whether something loads. */
  pending: boolean
  /** What screen readers say at the end, if they say something. */
  loadedLabel?: string
}

/**
 * Shows the loading sign of a list.
 *
 * @returns The mounted example.
 */
function showSign(): VueWrapper {
  return mountExample(
    `<DbfLoading
      :loading="state.pending"
      label="Die Termine werden geladen."
      :loaded-label="state.loadedLabel" />`,
    { state },
  )
}

/**
 * Lets time pass.
 *
 * @param time - Time in milliseconds.
 */
async function wait(time: number): Promise<void> {
  vi.advanceTimersByTime(time)
  await nextTick()
}

/**
 * Starts or ends the load.
 *
 * @param pending - Whether something loads from now on.
 */
async function load(pending: boolean): Promise<void> {
  state.pending = pending
  await nextTick()
}

/**
 * Reads the sign.
 *
 * @returns The words that everyone sees, or those that only screen readers say, in brackets.
 */
function readSign(): string {
  const { textContent, classList } = document.querySelector('.loading')!
  return classList.contains('visually-hidden') ? `(${textContent})` : textContent!
}

beforeEach(() => {
  vi.useFakeTimers()
  state = reactive({ pending: false, loadedLabel: 'Die Termine sind geladen.' })
})

describe('DbfLoading', () => {
  it('stands on the page without a word as long as nothing loads', () => {
    expect(
      renderExample(`
        <DbfLoading
          :loading="false"
          label="Die Termine werden geladen."
          loaded-label="Die Termine sind geladen." />`),
    ).toBe(canonicalize('<div class="loading" role="status"></div>'))
  })

  it('appears after a second, and says five seconds later that it takes longer than usual', async () => {
    showSign()
    await load(true)
    await wait(999)
    expect(readSign()).toBe('')
    await wait(1)
    expect(readSign()).toBe('Die Termine werden geladen.')
    await wait(4999)
    expect(readSign()).toBe('Die Termine werden geladen.')
    await wait(1)
    expect(readSign()).toBe('Die Termine werden geladen. Das dauert länger als sonst.')
  })

  it('counts the time of a load that has begun before the page was there', async () => {
    state.pending = true
    showSign()
    await wait(1000)
    expect(readSign()).toBe('Die Termine werden geladen.')
  })

  it('says to screen readers alone how the load has ended, a moment later than what it has brought', async () => {
    showSign()
    await load(true)
    await wait(1000)
    await load(false)
    expect(readSign()).toBe('()')
    await wait(149)
    expect(readSign()).toBe('()')
    await wait(1)
    expect(readSign()).toBe('(Die Termine sind geladen.)')
    await wait(5000)
    expect(readSign()).toBe('')
  })

  it('says nothing about a load that ends within a second', async () => {
    showSign()
    await load(true)
    await wait(900)
    await load(false)
    for (const time of [0, 150, 1000, 9000]) {
      await wait(time)
      expect(readSign()).toBe('')
    }
  })

  it('says nothing at the end if the app has no words for it, such as after an error', async () => {
    showSign()
    await load(true)
    await wait(1000)
    state.loadedLabel = undefined
    await load(false)
    await wait(150)
    expect(readSign()).toBe('')
    state.loadedLabel = 'Die Termine sind geladen.'
    await load(true)
    await load(false)
    await wait(150)
    expect(readSign()).toBe('')
  })

  it('says the end of two loads once, if the second begins before anyone has heard about the first', async () => {
    showSign()
    await load(true)
    await wait(1000)
    await load(false)
    await wait(100)
    await load(true)
    await wait(400)
    expect(readSign()).toBe('')
    await load(false)
    await wait(150)
    expect(readSign()).toBe('(Die Termine sind geladen.)')
    await load(true)
    await wait(400)
    await load(false)
    await wait(150)
    expect(readSign()).toBe('')
  })

  it('takes the words of the app for a load that takes its time', async () => {
    mountExample('<DbfLoading loading label="Loading events." slow-label="Still loading." />')
    await wait(1000)
    await wait(5000)
    expect(readSign()).toBe('Loading events. Still loading.')
  })
})
