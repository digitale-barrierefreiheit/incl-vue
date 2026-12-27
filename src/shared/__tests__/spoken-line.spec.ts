/**
 * Checks when a line that only screen readers read out says its sentences.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { useSpokenLine, type SpokenLine } from '../spoken-line.ts'

describe('a line that only screen readers read out', () => {
  /**
   * The line of a component.
   */
  let line: SpokenLine

  /**
   * Component with the line.
   */
  const Speaker = defineComponent(() => {
    line = useSpokenLine()
    return () => h('p', { role: 'status' }, line.words.value)
  })

  /**
   * Lets time pass and reads the line.
   *
   * @param time - Time in milliseconds.
   * @returns The words that stand in the line then.
   */
  async function readAfter(time: number): Promise<string> {
    vi.advanceTimersByTime(time)
    await nextTick()
    return document.querySelector('p')!.textContent!
  }

  beforeEach(() => {
    vi.useFakeTimers()
    mount(Speaker, { attachTo: document.body })
  })

  it('says a sentence a moment later than everything else changes, and is empty again five seconds later', async () => {
    line.say('Erledigt.')
    expect(await readAfter(149)).toBe('')
    expect(await readAfter(1)).toBe('Erledigt.')
    expect(await readAfter(4999)).toBe('Erledigt.')
    expect(await readAfter(1)).toBe('')
  })

  it('says only the last one of several sentences', async () => {
    line.say('Eins.')
    await readAfter(100)
    line.say('Zwei.')
    expect(await readAfter(100)).toBe('')
    expect(await readAfter(50)).toBe('Zwei.')
  })

  it('is empty in between, so that screen readers read the same sentence again', async () => {
    line.say('Eins.')
    await readAfter(150)
    line.say('Eins.')
    expect(await readAfter(0)).toBe('')
    expect(await readAfter(150)).toBe('Eins.')
    expect(await readAfter(4999)).toBe('Eins.')
  })

  it('takes back what it has not said yet, or what it still says', async () => {
    line.say('Eins.')
    line.clear()
    expect(await readAfter(150)).toBe('')
    line.say('Zwei.')
    await readAfter(150)
    line.clear()
    expect(await readAfter(0)).toBe('')
  })

  it('says a sentence as it is at that moment', () => {
    let number = 1
    line.say(() => `${number} gefunden`)
    number = 2
    vi.advanceTimersByTime(150)
    expect(line.words.value).toBe('2 gefunden')
  })

  it('waits for as long as a component wants', () => {
    mount(
      defineComponent(() => {
        line = useSpokenLine(1500)
        return () => null
      }),
    )
    line.say('Eins.')
    vi.advanceTimersByTime(1499)
    expect(line.words.value).toBe('')
    vi.advanceTimersByTime(1)
    expect(line.words.value).toBe('Eins.')
  })
})
