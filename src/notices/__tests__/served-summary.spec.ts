/**
 * Checks when an error summary from the server scrolls to its beginning.
 *
 * @module
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { waitForDrawing } from '../../__tests__/drawing.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'

/**
 * Summary of a form that the server has checked.
 */
const SUMMARY =
  '<DbfErrorSummary title="Nicht gesendet." :errors="{ email: \'Gib deine E-Mail-Adresse ein.\' }" />'

/**
 * Height of the window in pixels.
 */
const WINDOW_HEIGHT = 768

/**
 * What the browser knows of the page.
 */
interface Visit {
  /** How people have opened the page. */
  type: NavigationTimingType
  /** When the browser has painted it for the first time, in milliseconds since then. */
  paintedAgo: number
}

/**
 * Tells the page how people have opened it.
 *
 * @param visit - What the browser knows of it.
 */
function visitPage({ type, paintedAgo }: Visit): void {
  const entries: Record<string, unknown[]> = {
    navigation: [{ type }],
    paint: [{ startTime: performance.now() - paintedAgo }],
  }
  vi.spyOn(performance, 'getEntriesByType').mockImplementation(
    (kind) => entries[kind] as PerformanceEntry[],
  )
}

/**
 * Puts the summary on the page, where the browser gives it the focus and shows its middle.
 *
 * @param top - Upper edge of the summary in the window.
 * @param height - Its height.
 * @param hasFocus - Whether the focus is still on it when the scripts arrive.
 * @returns Whether the summary has scrolled.
 */
async function startPage(top: number, height: number, hasFocus = true): Promise<boolean> {
  const { container, start } = await openServerPage(SUMMARY)
  const summary = container.querySelector<HTMLElement>('.error-summary')!
  vi.spyOn(summary, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, top, 300, height))
  const scrollIntoView = vi.spyOn(summary, 'scrollIntoView')
  if (hasFocus) summary.focus()
  start()
  expect(scrollIntoView).not.toHaveBeenCalled()
  await waitForDrawing()
  return scrollIntoView.mock.calls.length > 0
}

describe('an error summary from the server', () => {
  beforeEach(() => {
    vi.stubGlobal('innerHeight', WINDOW_HEIGHT)
    visitPage({ type: 'navigate', paintedAgo: 200 })
  })

  it.each([
    ['begins above the window', -100, 900],
    ['ends below the window', 100, 700],
  ])('shows its beginning if it %s', async (_, top, height) => {
    expect(await startPage(top, height)).toBe(true)
  })

  it('stays where it is if people see all of it', async () => {
    expect(await startPage(100, 400)).toBe(false)
  })

  it.each([
    ['have loaded the page once more', { type: 'reload', paintedAgo: 200 }],
    ['have come back to the page', { type: 'back_forward', paintedAgo: 200 }],
    ['have read on before the scripts came', { type: 'navigate', paintedAgo: 1500 }],
  ] as const)('stays where it is if people %s', async (_, visit) => {
    visitPage(visit)
    expect(await startPage(-100, 900)).toBe(false)
  })

  it('stays where it is if people are somewhere else already', async () => {
    expect(await startPage(-100, 900, false)).toBe(false)
  })
})
