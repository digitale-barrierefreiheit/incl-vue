/**
 * Texts that a browser puts into a text area by itself, without an event that would tell the page.
 *
 * @module
 */

/**
 * Tells the page about another text in its text area, as if people had just written it: what they had written before they
 * left the page and came back, or the first text after they have reset the form.
 *
 * @param area - The text area.
 * @param known - Text that the page knows. The browser writes its line breaks in one way only.
 */
export function tellOfOtherText(area: HTMLTextAreaElement, known: string): void {
  if (area.value === known.replace(/\r\n?/g, '\n')) return
  area.dispatchEvent(new Event('input', { bubbles: true }))
}
