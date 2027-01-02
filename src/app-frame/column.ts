/**
 * Column with the areas of an app, which people can shrink to the symbols of the areas, so that more room is left for the
 * content. An attribute of the root element tells the CSS of the design system what the column shows.
 *
 * This module also belongs to the script for the head of every page, so that the column has its width from the start. It
 * therefore needs nothing but the browser, and answers for buttons that do not exist yet.
 *
 * @module
 */
import { isHeldEnter } from '../shared/held-key.ts'
import { measureTop } from '../shared/held-place.ts'
import { DOUBLE_CLICK_TIME, hold, isByPointer } from '../shared/second-press.ts'
import { readChoice, storeChoice } from '../shared/stored-choice.ts'

/**
 * What the column shows: the names of the areas with their symbols, or the symbols alone.
 */
type ColumnLook = 'names' | 'symbols'

/**
 * Name under which the browser keeps what the column shows.
 */
const COLUMN_KEY = 'dbf-app-column'

/**
 * Reads what the column shows now.
 *
 * @returns Names or symbols, or `undefined` as long as nobody answers the button.
 */
function readLook(): ColumnLook | undefined {
  return document.documentElement.dataset.dbfAppColumn as ColumnLook | undefined
}

/**
 * Lets the column show the names or only the symbols.
 *
 * @param look - What it shows.
 */
function showLook(look: ColumnLook): void {
  document.documentElement.dataset.dbfAppColumn = look
}

/**
 * Lets the column show what people have chosen last, also on another page. Where the browser keeps nothing, the column
 * stays as it is.
 */
function showStoredLook(): void {
  const look = readChoice(COLUMN_KEY) as ColumnLook | undefined
  showLook(look ?? readLook() ?? 'names')
}

/**
 * Changes what the column shows, and lets the browser keep it.
 */
function changeLook(): void {
  const look = readLook() === 'symbols' ? 'names' : 'symbols'
  showLook(look)
  storeChoice(COLUMN_KEY, look)
}

/**
 * Finds the element with which the text in the window begins.
 *
 * @returns The element, or `undefined` if the window shows none.
 */
function findFirstInWindow(): Element | undefined {
  const elements = [...document.querySelectorAll('.app-content *')]
  return elements.find((element) => measureTop(element) > 0)
}

/**
 * Holds the text beside the column in its place while it gets another width and its lines break anew. Browsers do so, too,
 * but not every one every time. Safari scrolls by whole pixels and always rounds down, so that the text would sink a
 * little with every press.
 *
 * @param change - What changes the width.
 */
function keepPlace(change: () => void): void {
  const first = findFirstInWindow()
  const place = first ? measureTop(first) : 0
  change()
  const move = first ? measureTop(first) - place : 0
  window.scrollBy({ top: Math.round(move), behavior: 'instant' })
}

/**
 * Tells whether people have pressed the button of the column.
 *
 * @param press - Click or key.
 * @returns Whether it hits the button or its symbol.
 */
function hitsButton({ target }: Event): boolean {
  return target instanceof Element && target.closest('.app-column-button') !== null
}

/**
 * Lets the button hear of a held Enter key only once.
 *
 * @param press - Key that people press or hold.
 */
function ignoreHeldPress(press: KeyboardEvent): void {
  if (hitsButton(press) && isHeldEnter(press)) press.preventDefault()
}

/**
 * Creates the answer to every click on the page. A click on the button changes the column. The second click of a double
 * click would hit what has just moved under the pointer, so it does nothing. Without a pointer that cannot happen: people
 * who go on with the keyboard at once hit what they have chosen.
 *
 * @returns Answers a click.
 */
function createAnswer(): (click: MouseEvent) => void {
  /**
   * Time of the last change.
   */
  let changedAt = -Infinity

  return (click) => {
    const isSoon = click.timeStamp - changedAt < DOUBLE_CLICK_TIME
    if (isSoon && (hitsButton(click) || isByPointer(click))) hold(click)
    else if (hitsButton(click)) {
      changedAt = click.timeStamp
      keepPlace(changeLook)
    }
  }
}

/**
 * Shows the column as people have left it, and answers the button. The button appears as soon as that has happened.
 *
 * @returns Ends it, and lets the button disappear. It does nothing if the script in the head of the page has begun before.
 */
export function beginColumn(): () => void {
  if (readLook()) return () => undefined
  const end = new AbortController()
  const { signal } = end
  showStoredLook()
  window.addEventListener('pageshow', showStoredLook, { signal })
  document.addEventListener('click', createAnswer(), { capture: true, signal })
  document.addEventListener('keydown', ignoreHeldPress, { signal })
  return () => {
    end.abort()
    delete document.documentElement.dataset.dbfAppColumn
  }
}
