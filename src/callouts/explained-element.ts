/**
 * What a callout explains.
 *
 * @module
 */

/**
 * Controls that people can use now. Of several radio buttons, only the chosen one counts.
 */
const CONTROLS =
  ':is(a[href], button, input, select, summary, textarea)' +
  ':not(:disabled, [type="hidden"])' +
  ':not([type="radio"]:not(:checked))'

/**
 * Finds what a callout explains: the element behind it, and there the first control.
 *
 * @param callout - Speech bubble on the page.
 * @returns The control, or the element if it holds none, or what is around the callout if nothing follows.
 */
export function findExplained(callout: HTMLElement): HTMLElement {
  const explained = callout.nextElementSibling as HTMLElement | null
  if (!explained) return callout.parentElement!
  if (explained.matches(CONTROLS)) return explained
  return explained.querySelector<HTMLElement>(CONTROLS) ?? explained
}
