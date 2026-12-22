/**
 * Hints of a segmented button and its segments, which stand together below it.
 *
 * @module
 */

/**
 * Gives an id to every hint. Segments that share a reason share its hint, which stands there once.
 *
 * @param hints - Hints of the segmented button and its segments; missing ones are left out.
 * @param buttonId - Id that no other segmented button has.
 * @returns The id of every hint by its words, in the order of the hints.
 */
export function identifyHints(
  hints: (string | undefined)[],
  buttonId: string,
): Map<string, string> {
  const words = new Set(hints.filter((hint): hint is string => Boolean(hint)))
  return new Map([...words].map((hint, position) => [hint, `${buttonId}-hint-${position}`]))
}
