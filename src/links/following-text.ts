/**
 * Finds out what follows a link in its text, because CSS cannot: the focus indicator lies close to
 * the link before a space and leaves room for a punctuation mark.
 *
 * @module
 */
import type { Directive } from 'vue'

/**
 * What follows a link, as far as the focus indicator adapts to it.
 */
type Follower = 'space' | 'punctuation'

/**
 * Tells whether an element takes part in a line of text, instead of starting a block of its own.
 *
 * @param element - Element around or behind a link.
 * @returns Whether the element stands inside a line.
 */
function standsInLine(element: Element): boolean {
  return getComputedStyle(element).display.startsWith('inline')
}

/**
 * Finds the block whose text a link belongs to.
 *
 * @param link - Link in a text.
 * @returns The closest element around the link that starts a block, such as a paragraph.
 */
function findBlock(link: Element): Element {
  const parent = link.parentElement ?? link
  return parent !== link && standsInLine(parent) ? findBlock(parent) : parent
}

/**
 * Tells whether a node behind a link ends the line of text, so that nothing follows the link there.
 *
 * @param node - Node behind the link.
 * @returns Whether the node breaks the line or starts a block.
 */
function endsLine(node: Node): boolean {
  return node instanceof Element && (node.matches('br') || !standsInLine(node))
}

/**
 * Tells how to go on at a node behind a link.
 *
 * @param node - Node behind the link.
 * @returns Whether to pass over the node with its content, because nobody sees it.
 */
function passOverHiddenText(node: Node): number {
  const isHidden = node instanceof Element && node.matches('.visually-hidden')
  return isHidden ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
}

/**
 * Reads the text that follows a link in its block, up to the end of the line.
 *
 * @param link - Link in a text.
 * @returns The first piece of text behind the link, empty if none follows.
 */
function readFollowingText(link: Element): string {
  const walker = document.createTreeWalker(
    findBlock(link),
    NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT,
    passOverHiddenText,
  )
  walker.currentNode = link
  while (walker.lastChild());
  while (walker.nextNode() && !endsLine(walker.currentNode)) {
    const text = walker.currentNode instanceof Text ? walker.currentNode.data : ''
    if (text) return text
  }
  return ''
}

/**
 * Tells what follows a link in its text.
 *
 * @param link - Link in a text.
 * @returns A space, also where nothing follows, a punctuation mark that fits into the room beside the
 *   link, or `undefined` for any other character.
 */
function findFollower(link: Element): Follower | undefined {
  const text = readFollowingText(link)
  if (/^(?:\s|$)/.test(text)) return 'space'
  return /^[.,:;!)]/.test(text) ? 'punctuation' : undefined
}

/**
 * Writes into `data-followed-by` what follows a link.
 *
 * @param link - Link in a text.
 */
function markFollower(link: HTMLElement): void {
  const follower = findFollower(link)
  if (follower) link.dataset.followedBy = follower
  else delete link.dataset.followedBy
}

/**
 * Marks a link with what follows it in its text, as soon as it stands on the page and again whenever
 * it takes the focus, because the text may have changed since.
 */
export const vFollowingText: Directive<HTMLElement> = {
  mounted(link) {
    markFollower(link)
    link.addEventListener('focus', () => markFollower(link))
  },
}
