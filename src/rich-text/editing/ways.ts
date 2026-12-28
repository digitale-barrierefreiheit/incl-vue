/**
 * Ways between a text and its toolbar for people who write without the pointer, and the way from its label.
 *
 * @module
 */

/**
 * What the ways connect.
 */
export interface WayPoints {
  /** Label of the text. */
  label: HTMLElement
  /** Toolbar above the text. */
  bar: HTMLElement
  /** Element in which people write. */
  text: HTMLElement
  /** Leads into the text and brings the caret into view. */
  goToText: () => void
  /** Leads into the text without scrolling. */
  focusText: () => void
  /** Signal that comes when the text leaves the page. */
  end: AbortSignal
}

/**
 * Connects a text with its toolbar and its label. Alt+F10 leads from the text to the first button and back again. The
 * Escape key also leads back, unless it closes a popover first. A click on the label leads into the text, as with every
 * field: a browser only knows that way for its own fields.
 *
 * @param points - What the ways connect.
 */
export function connectWays({ label, bar, text, goToText, focusText, end }: WayPoints): void {
  /**
   * Leads to the first button. Some browsers do not show the focus after this key by themselves.
   */
  function goToButtons(): void {
    bar.querySelector<HTMLElement>('button, input')!.focus({ focusVisible: true })
  }

  /**
   * Tells whether a key leads somewhere.
   *
   * @param press - Key that people press.
   * @param isInBar - Whether they are in the toolbar.
   * @returns Whether it does.
   */
  function isWay({ key, altKey, target }: KeyboardEvent, isInBar: boolean): boolean {
    if (key === 'F10' && altKey) return isInBar || text.contains(target as Node)
    return key === 'Escape' && isInBar && !bar.querySelector(':popover-open')
  }

  /**
   * Answers a key that leads somewhere.
   *
   * @param press - Key anywhere on the page.
   */
  function answerKey(press: KeyboardEvent): void {
    const isInBar = bar.contains(press.target as Node)
    if (press.defaultPrevented || !isWay(press, isInBar)) return
    press.preventDefault()
    if (press.repeat) return
    if (isInBar) goToText()
    else goToButtons()
  }

  document.addEventListener('keydown', answerKey, { signal: end })
  document.addEventListener(
    'click',
    ({ target }) => {
      if (label.contains(target as Node)) focusText()
    },
    { signal: end },
  )
}
