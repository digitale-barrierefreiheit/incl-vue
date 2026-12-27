/**
 * Where the reason stands that says why a button of a bar can do nothing for now.
 *
 * @module
 */

/**
 * Distance in pixels from the edges of the window.
 */
const MARGIN = 20

/**
 * Tells whether people see a part of an element, also after they have zoomed in with two fingers.
 *
 * @param element - Element of the page.
 * @returns Whether it lies in the part of the page that they see.
 */
function isInView(element: Element): boolean {
  const { top, bottom, left, right } = element.getBoundingClientRect()
  const { offsetTop, offsetLeft, width, height } = window.visualViewport!
  return (
    bottom > offsetTop &&
    top < offsetTop + height &&
    right > offsetLeft &&
    left < offsetLeft + width
  )
}

/**
 * Lays a reason beside its button, or at the upper edge of what people see if the button is out of view, such as after
 * they have used a key for it. The names of the anchor are for Chrome and Edge before version 137.
 *
 * @param reason - Popover with the reason, before it opens.
 * @param button - The button.
 */
export function placeReason(reason: HTMLElement, button: HTMLElement): void {
  const anchor = `--${reason.id}`
  button.style.anchorName = anchor
  reason.style.positionAnchor = anchor
  const { offsetTop, offsetLeft } = window.visualViewport!
  const isBeside = isInView(button)
  reason.style.insetBlock = isBeside ? '' : `${offsetTop + MARGIN}px auto`
  reason.style.insetInline = isBeside ? '' : `${offsetLeft + MARGIN}px auto`
  reason.style.positionTryFallbacks = isBeside ? '' : 'none'
}
