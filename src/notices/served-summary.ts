/**
 * Error summary that the server has put on the page. The browser gives it the focus by itself, but of a summary that is
 * higher than the window it shows the middle.
 *
 * @module
 */
import { afterDrawing } from '../shared/drawing.ts'

/**
 * How long people look at a new page before they read on, in milliseconds.
 */
const FIRST_GLANCE = 1000

/**
 * Tells whether people have only just opened the page. After they have loaded it once more or have come back to it, it
 * stays where they have read, and also if they have read on before its scripts came.
 *
 * @returns Whether they see it for the first time.
 */
function isFirstGlance(): boolean {
  const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  const now = performance.now()
  const paintedAt = performance.getEntriesByType('paint')[0]?.startTime ?? now
  return visit?.type === 'navigate' && now - paintedAt <= FIRST_GLANCE
}

/**
 * Shows the beginning of a summary if the window cuts it off. Only after two frames every browser has moved the focus.
 *
 * @param summary - Element of the summary.
 */
export function showBeginning(summary: HTMLElement): void {
  afterDrawing(() => {
    if (document.activeElement !== summary || !isFirstGlance()) return
    const { top, bottom } = summary.getBoundingClientRect()
    if (top < 0 || bottom > window.innerHeight) summary.scrollIntoView()
  })
}
