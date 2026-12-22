/**
 * References from a control to the elements that describe it.
 *
 * @module
 */

/**
 * Joins the ids of elements to the value of an attribute such as `aria-describedby`.
 *
 * @param ids - Ids in the order in which screen readers read the elements; missing ones are left out.
 * @returns The ids with a space between them, or `undefined` without any id, so that the attribute is
 *   left out.
 */
export function referTo(...ids: (string | false | undefined)[]): string | undefined {
  return ids.filter(Boolean).join(' ') || undefined
}
