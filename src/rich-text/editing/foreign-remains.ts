/**
 * Remains of other programs in a text: what nobody wants to publish, and what means nothing in the new place.
 *
 * @module
 */
import { listParts } from './foreign-page.ts'

/**
 * Comments and struck-out words, which would go online by mistake, and what shows no words of its own. Words for screen
 * readers alone are written anew by the website. Word in the browser ends every paragraph with a space (`.EOP`), and
 * Chrome some texts with a line break.
 */
const UNWANTED_PARTS = [
  '[style*=":comment"], .MsoCommentReference, .msocomanchor',
  'del, s, strike, [style*="line-through"]',
  '.visually-hidden, .EOP, .Apple-interchange-newline',
  'audio, iframe, noscript, object, script, style, svg, video',
].join()

/**
 * Leaves out what nobody wants to publish.
 *
 * @param page - Page of another program.
 */
function dropUnwantedParts(page: Document): void {
  listParts(page, UNWANTED_PARTS).forEach((part) => part.remove())
}

/**
 * Writes the signs that the style sheet draws on our own pages.
 *
 * @param page - Page of another program.
 */
function writeDrawnSigns(page: Document): void {
  listParts(page, '.gender-colon').forEach((colon) => colon.replaceWith(':'))
  listParts(page, '.thousands-separator').forEach((point) => point.replaceWith('.'))
}

/**
 * Leaves the words of links that lead to a place in the same text, because that place does not come along.
 *
 * @param page - Page of another program.
 */
function dropLinksToPlaces(page: Document): void {
  listParts(page, 'a[href^="#"]').forEach((link) => link.replaceWith(...link.childNodes))
}

/**
 * Forgets the languages of all words. Word and other programs set them by themselves, and they are not always right.
 *
 * @param page - Page of another program.
 */
function dropLanguages(page: Document): void {
  listParts(page, '[lang]').forEach((part) => part.removeAttribute('lang'))
}

/**
 * Moves the language of a whole part of the text to its words, where the editor keeps it.
 *
 * @param page - Page of another program.
 */
function moveLanguagesToWords(page: Document): void {
  for (const part of listParts(page, '[lang]:not(span)')) {
    const words = page.createElement('span')
    words.lang = part.lang
    words.append(...part.childNodes)
    part.append(words)
  }
}

/**
 * Keeps words apart that have stood below each other although their elements stand within a line.
 *
 * @param page - Page of another program.
 */
function separateLines(page: Document): void {
  listParts(page, '[style*="display: block"]').forEach((part) => part.replaceWith(' ', part, ' '))
}

/**
 * Writes a line break wherever a box shows one that HTML does not count, as with the lines of a program.
 *
 * @param page - Page of another program.
 */
function writeLineBreaks(page: Document): void {
  for (const box of listParts(page, 'pre')) {
    box.innerHTML = box.innerHTML.trim().replaceAll('\n', '<br>')
  }
}

/**
 * Makes one space out of several, with which programs move words to the right, or which stay behind around something
 * that has left the page.
 *
 * @param page - Page of another program.
 */
function joinSpaces(page: Document): void {
  page.body.normalize()
  const texts = page.createTreeWalker(page.body, NodeFilter.SHOW_TEXT)
  while (texts.nextNode()) {
    const text = texts.currentNode as Text
    text.data = text.data.replace(/[ \u00a0]{2,}/g, ' ')
  }
}

/**
 * Removes the remains of another program from a text.
 *
 * @param page - Page of that program.
 * @param isPasted - Whether people paste a part of it. In a whole text that another editor has stored, links to places
 *   and languages are right.
 */
export function removeRemains(page: Document, isPasted: boolean): void {
  dropUnwantedParts(page)
  writeDrawnSigns(page)
  if (isPasted) {
    dropLinksToPlaces(page)
    dropLanguages(page)
  } else {
    moveLanguagesToWords(page)
  }
  separateLines(page)
  writeLineBreaks(page)
  joinSpaces(page)
}
