/**
 * What stands around an element of the page.
 *
 * @module
 */

/**
 * Lists the elements around an element, such as a column, a dialog and at last the page.
 *
 * @param element - Element of the page.
 * @returns The elements from the inside out.
 */
export function listSurroundings(element: Element): Element[] {
  const surroundings: Element[] = []
  for (let box = element.parentElement; box; box = box.parentElement) surroundings.push(box)
  return surroundings
}
