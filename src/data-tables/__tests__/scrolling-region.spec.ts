/**
 * Checks that the Tab key stops at the region around a table only if that scrolls to the side.
 *
 * @module
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { drawing, drawTables, resize } from './drawn-table.ts'
import { createTableState, findButton, mountTable } from './tables.ts'

/**
 * Attributes of a region that people can reach.
 */
const REACHABLE = { role: 'region', 'aria-label': 'Erfolgskriterien der WCAG 2.2', tabindex: '0' }

/**
 * Reads the attributes of the region that matter for people.
 *
 * @returns The attributes that it has.
 */
function readRegion(): Record<string, string> {
  const { attributes } = document.querySelector('.table-scroll')!
  const names = Object.keys(REACHABLE)
  return Object.fromEntries(
    Array.from(attributes, ({ name, value }) => [name, value]).filter(([name]) =>
      names.includes(name!),
    ),
  )
}

describe('useScrollingRegion', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
    drawTables()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('makes a region that scrolls reachable, and names it like the table', async () => {
    drawing.tableWidth = 900
    mountTable(createTableState())
    await nextTick()
    expect(readRegion()).toEqual(REACHABLE)
  })

  it('needs no stop for a table that fits', async () => {
    mountTable(createTableState())
    await nextTick()
    expect(readRegion()).toEqual({})
  })

  it('follows the width of the region and of the table', async () => {
    mountTable(createTableState())
    await resize('.table-scroll', { regionWidth: 700 })
    expect(readRegion()).toEqual(REACHABLE)
    await resize('.data-table-records', { tableWidth: 700 })
    expect(readRegion()).toEqual({})
  })

  it('keeps the stop as long as it has the focus, which would get lost otherwise', async () => {
    drawing.tableWidth = 900
    const page = mountTable(createTableState())
    page.get<HTMLElement>('.table-scroll').element.focus()
    await resize('.table-scroll', { regionWidth: 900 })
    expect(readRegion()).toEqual(REACHABLE)
    findButton(page, 'Prüfliste drucken').element.focus()
    vi.runAllTimers()
    await nextTick()
    expect(readRegion()).toEqual({})
  })
})
