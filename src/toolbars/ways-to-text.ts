/**
 * Ways from a ribbon into the text below it and back. The rules are those of the script that the manual shows for
 * websites without Vue.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, type ShallowRef } from 'vue'
import { TEXTS } from '../shared/texts.ts'
import { rememberTextPlace, type TextPlace } from './text-place.ts'

/**
 * Connects the ribbon that is being set up with its text. The Escape key and Alt+F10 lead into the text, to the place
 * that people have left. From everywhere else, Alt+F10 leads to the open tab.
 *
 * @param ribbon - Element of the ribbon.
 * @param findText - Finds the text. It may appear later than the ribbon.
 * @returns A function that leads into the text.
 */
export function useWaysToText(
  ribbon: Readonly<ShallowRef<HTMLElement | null>>,
  findText: () => HTMLElement | null,
): () => void {
  /**
   * What ends all listening.
   */
  const end = new AbortController()

  /**
   * Place of people in the text.
   */
  let place: TextPlace | undefined

  /**
   * Notes the place that people leave in the text, before anything else happens. Some buttons in a text disappear as soon
   * as they lose the focus.
   *
   * @param event - Focus that leaves an element.
   */
  function noteLeaving({ target }: FocusEvent): void {
    if (findText()?.contains(target as Node)) place!.note(target as HTMLElement)
  }

  /**
   * Leads to the open tab. Whoever only reads the text often has no focus in it, but shall come back to the same place.
   *
   * @param origin - Element with the focus, or the page.
   */
  function goToTabs(origin: Element): void {
    const text = findText()
    if (text && !text.matches(TEXTS) && origin.contains(text)) place!.note(text)
    const tab = ribbon.value!.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')
    tab?.focus({ focusVisible: true })
  }

  /**
   * Answers the keys for the ways. An open popover of the ribbon closes with the Escape key first, and behind a dialog the
   * page waits.
   *
   * @param press - Key anywhere on the page.
   */
  function answerKey(press: KeyboardEvent): void {
    const { key, altKey, ctrlKey, metaKey, shiftKey } = press
    const origin = press.target as Element
    const isInRibbon = ribbon.value!.contains(origin)
    if (press.defaultPrevented || ctrlKey || metaKey || shiftKey) return
    if (document.querySelector('dialog:modal')) return
    const isEscape = key === 'Escape' && !ribbon.value!.querySelector(':popover-open')
    if (!(isEscape && isInRibbon) && !(key === 'F10' && altKey)) return
    press.preventDefault()
    if (press.repeat) return
    if (isInRibbon) place!.goBack()
    else goToTabs(origin)
  }

  onMounted(() => {
    place = rememberTextPlace(ribbon.value!, findText)
    document.addEventListener('focusout', noteLeaving, { capture: true, signal: end.signal })
    document.addEventListener('keydown', answerKey, { signal: end.signal })
  })
  onBeforeUnmount(() => end.abort())

  return () => place!.goBack()
}
