/**
 * Checks how long the choice of a section tells what someone is going to read.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { followLatestChoice } from '../latest-choice.ts'

/**
 * Tells whether a choice still counts after the Tabs have stood at several places in the window.
 *
 * @param places - Distances to the top of the window, in their order.
 * @returns Whether it counts.
 */
function countsAfter(...places: number[]): boolean {
  const choice = followLatestChoice()
  places.forEach((top) => choice.follow(top))
  return choice.counts()
}

describe('the latest choice', () => {
  it('counts from the start, because the page may have opened with a section', () => {
    expect(followLatestChoice().counts()).toBe(true)
  })

  it('counts while people read on', () => {
    expect(countsAfter(300, 100, -2000)).toBe(true)
  })

  it('counts although people have moved the page back a little', () => {
    expect(countsAfter(300, 100, 124)).toBe(true)
  })

  it('ends when people go back up, also in small steps', () => {
    expect(countsAfter(300, 100, 125)).toBe(false)
    expect(countsAfter(300, 100, 113, 125)).toBe(false)
  })

  it('does not count again when people come down once more', () => {
    expect(countsAfter(300, 100, 400, 100)).toBe(false)
  })

  it('counts anew as soon as people choose another section, wherever that is', () => {
    const choice = followLatestChoice()
    choice.follow(100)
    choice.follow(400)
    choice.renew()
    choice.follow(500)
    expect(choice.counts()).toBe(true)
  })

  it('counts on when the Tabs have moved without people having gone anywhere', () => {
    const choice = followLatestChoice()
    choice.follow(100)
    choice.forgetPlace()
    choice.follow(900)
    expect(choice.counts()).toBe(true)
  })

  it('stays ended when the Tabs have moved', () => {
    const choice = followLatestChoice()
    choice.follow(100)
    choice.follow(400)
    choice.forgetPlace()
    choice.follow(100)
    expect(choice.counts()).toBe(false)
  })
})
