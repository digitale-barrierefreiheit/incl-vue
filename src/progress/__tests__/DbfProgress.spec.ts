/**
 * Checks the bar that shows how far something has got: its HTML, as the manual prescribes it, what screen readers
 * say, and where the focus goes at the start and at the end.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, reactive } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

/**
 * Bar with a slot that an app fills.
 *
 * @param slot - What stands in the place of the bar while nothing goes on.
 * @returns The template.
 */
function writeBar(slot: string): string {
  return `
    <p>Davor <a href="#davor">Link</a></p>
    <DbfProgress
      :running="state.isUploading"
      label="Protokoll.pdf wird hochgeladen"
      :value="state.uploaded"
      :max="20"
      :value-text="state.uploaded + ' von 20 MB'"
      done-label="Protokoll.pdf ist hochgeladen."
      cancellable
      @cancel="cancel">${slot}</DbfProgress>
    <button id="after">Danach</button>`
}

/**
 * What the app tells the bar.
 */
let state: {
  /** Whether the upload goes on. */
  isUploading: boolean
  /** How much of the file has arrived. */
  uploaded: number
}

/**
 * What the app does when people cancel the upload.
 */
const cancel = vi.fn()

/**
 * Shows the bar.
 *
 * @param slot - What stands in its place while nothing goes on.
 * @returns The page with the bar.
 */
function showBar(slot = '<DbfButton>Hochladen</DbfButton>'): VueWrapper {
  return mountExample(writeBar(slot), { state, cancel })
}

/**
 * Changes what the app tells the bar.
 *
 * @param change - What is different now.
 */
async function change(change: Partial<typeof state>): Promise<void> {
  Object.assign(state, change)
  await nextTick()
}

/**
 * Lets time pass, and reads what only screen readers say then.
 *
 * @param time - Time in milliseconds.
 * @returns The words in the status of the bar.
 */
async function hearAfter(time: number): Promise<string | null> {
  vi.advanceTimersByTime(time)
  await nextTick()
  return document.querySelector('[role="status"]')!.textContent
}

/**
 * Lets the computer repeat the Enter key, as it does while people hold it.
 *
 * @returns Whether the key presses what has the focus.
 */
function holdEnter(): boolean {
  const press = new KeyboardEvent('keydown', {
    key: 'Enter',
    repeat: true,
    bubbles: true,
    cancelable: true,
  })
  return document.activeElement!.dispatchEvent(press)
}

beforeEach(() => {
  vi.useFakeTimers()
  cancel.mockReset()
  state = reactive({ isUploading: true, uploaded: 12 })
})

describe('DbfProgress', () => {
  it('shows a bar with its label, its value in words and a button that cancels', () => {
    expect(
      renderExample(`
        <DbfProgress
          running
          label="Protokoll.pdf wird hochgeladen"
          :value="12"
          :max="20"
          value-text="12 von 20&#8239;MB"
          done-label="Protokoll.pdf ist hochgeladen."
          cancellable>
          <DbfButton>Hochladen</DbfButton>
        </DbfProgress>`),
    ).toBe(
      canonicalize(`
        <div class="progress">
          <label class="progress-label" id="hochladen-name" for="hochladen">Protokoll.pdf wird hochgeladen</label>
          <progress class="progress-bar" id="hochladen" max="20" value="12"
            aria-valuetext="12 von 20&#8239;MB"></progress>
          <p class="progress-value">12 von 20&#8239;MB</p>
          <button class="button-quiet" type="button" id="abbrechen"
            aria-labelledby="abbrechen hochladen-name"><span> Abbrechen </span></button>
        </div>
        <div class="visually-hidden" role="status"></div>`),
    )
  })

  it('counts up to 100 and has no button unless the app wants it', () => {
    const bar = mountExample(
      '<DbfProgress running label="Video wird umgewandelt" :value="40" value-text="40 %" />',
    )
    expect(bar.get('progress').element.max).toBe(100)
    expect(bar.find('button').exists()).toBe(false)
  })

  it('makes room for its slot as long as nothing goes on', async () => {
    state.isUploading = false
    const page = showBar()
    expect(page.find('.progress').exists()).toBe(false)
    expect(page.get('.button').text()).toBe('Hochladen')
    await change({ isUploading: true })
    expect(page.find('.progress').exists()).toBe(true)
    expect(page.find('.button').exists()).toBe(false)
  })

  it('tells screen readers how it begins and ends, and nothing in between', async () => {
    state.isUploading = false
    showBar()
    await change({ isUploading: true, uploaded: 0 })
    expect(await hearAfter(149)).toBe('')
    expect(await hearAfter(1)).toBe('Protokoll.pdf wird hochgeladen')
    expect(await hearAfter(5000)).toBe('')
    await change({ uploaded: 19 })
    expect(await hearAfter(1000)).toBe('')
    await change({ isUploading: false, uploaded: 20 })
    expect(await hearAfter(149)).toBe('')
    expect(await hearAfter(1)).toBe('Protokoll.pdf ist hochgeladen.')
  })

  it('says nothing about a bar that is there from the start', async () => {
    showBar()
    expect(await hearAfter(1000)).toBe('')
  })

  it('says nothing about an end before everything has been done', async () => {
    state.isUploading = false
    showBar()
    await change({ isUploading: true })
    await change({ isUploading: false })
    expect(await hearAfter(1000)).toBe('')
  })

  it('reports that people cancel', async () => {
    await showBar().get('.progress button').trigger('click')
    expect(cancel).toHaveBeenCalledOnce()
  })

  it.each([
    ['a link', '<p><a id="next" href="/protokoll">Protokoll.pdf ansehen</a></p>'],
    ['a link alone', '<DbfLink id="next" to="/protokoll">Protokoll.pdf ansehen</DbfLink>'],
    ['a button', '<p>Text</p><div><DbfButton id="next">Hochladen</DbfButton></div>'],
    [
      'the title of a notice',
      '<div><h3 id="next" tabindex="-1">Nicht hochgeladen.</h3><button>Noch einmal</button></div>',
    ],
  ])('hands the focus on to %s at its end', async (_name, slot) => {
    showBar(slot)
    document.querySelector<HTMLElement>('.progress button')!.focus()
    await change({ isUploading: false })
    expect(document.activeElement!.id).toBe('next')
  })

  it('hands the focus on to the title of a notice, not to the button below it', async () => {
    showBar(`
      <DbfNotice type="error" title="Protokoll.pdf ist nicht hochgeladen." :heading-level="3">
        <template #actions><DbfButton>Erneut versuchen</DbfButton></template>
      </DbfNotice>`)
    document.querySelector<HTMLElement>('.progress button')!.focus()
    await change({ isUploading: false })
    expect(document.activeElement).toBe(document.querySelector('.notice-title'))
  })

  it('hands the focus on to its button at the start, and a held Enter key does not press that', async () => {
    state.isUploading = false
    showBar('<div><DbfButton id="start">Hochladen</DbfButton></div>')
    document.getElementById('start')!.focus()
    await change({ isUploading: true })
    expect(document.activeElement).toBe(document.querySelector('.progress button'))
    expect(holdEnter()).toBe(false)
  })

  it('leaves the focus lost at the start if it has no button', async () => {
    state.isUploading = false
    mountExample(
      `<p><a href="#davor">Link</a></p>
      <DbfProgress :running="state.isUploading" label="Umwandlung" :value="1" value-text="1 %">
        <button id="start">Umwandeln</button>
      </DbfProgress>
      <button>Danach</button>`,
      { state },
    )
    document.getElementById('start')!.focus()
    await change({ isUploading: true })
    expect(document.activeElement).toBe(document.body)
  })

  it.each([
    ['start', true],
    ['end', false],
  ])('leaves the focus alone at the %s if it stands somewhere else', async (_name, isUploading) => {
    state.isUploading = !isUploading
    showBar()
    document.getElementById('after')!.focus()
    await change({ isUploading })
    expect(document.activeElement!.id).toBe('after')
  })

  it('keeps the focus away from what is not its own if its slot has nothing to press', async () => {
    showBar('<p>Fertig</p>')
    document.querySelector<HTMLElement>('.progress button')!.focus()
    await change({ isUploading: false })
    expect(document.activeElement).toBe(document.body)
  })

  it('presses nothing else while people still hold the Enter key', async () => {
    showBar()
    document.querySelector<HTMLElement>('.progress button')!.focus()
    await change({ isUploading: false })
    expect(holdEnter()).toBe(false)
  })

  it('passes attributes on to the bar', () => {
    const bar = mountExample(
      '<DbfProgress running class="wide" label="Laden" :value="1" value-text="1 %" />',
    )
    expect(bar.get('.progress').classes()).toEqual(['wide', 'progress'])
  })
})
