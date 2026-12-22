/**
 * Watches a text area while someone writes in it.
 *
 * @module
 */

/**
 * Time between two looks at the text in milliseconds.
 */
const LOOK_INTERVAL = 1000

/**
 * How many looks in a row find the text unchanged before it counts as a pause. After a single one,
 * people who type slowly would hear the count after nearly every letter.
 */
const LOOKS_PER_PAUSE = 3

/**
 * What happens while someone writes.
 */
export interface TypingEvents {
  /** The text was looked at. */
  onLook: () => void
  /** Whoever writes has made a pause of at least three seconds. */
  onPause: () => void
  /** The text area has lost the focus without an event. */
  onLeave: () => void
}

/**
 * Looks at a text area once a second as long as it has the focus: programs for speech input change
 * the text without telling the page.
 *
 * @param area - Text area with the focus.
 * @param events - What happens while someone writes.
 * @returns Stops watching.
 */
export function watchTyping(area: HTMLTextAreaElement, events: TypingEvents): () => void {
  let seenText = area.value
  let unchangedLooks = 0

  /**
   * Looks at the text and reports what happened since the last look.
   */
  function look(): void {
    if (document.activeElement !== area) {
      events.onLeave()
      return
    }
    unchangedLooks = area.value === seenText ? unchangedLooks + 1 : 0
    seenText = area.value
    events.onLook()
    if (unchangedLooks >= LOOKS_PER_PAUSE) events.onPause()
  }

  const timer = setInterval(look, LOOK_INTERVAL)
  return () => clearInterval(timer)
}
