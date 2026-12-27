/**
 * What a bar of buttons does by itself, whether it is a toolbar or a ribbon. The rules are those of the script that the
 * manual shows for websites without Vue.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, watch, type Ref, type ShallowRef } from 'vue'
import { useSpokenLine } from '../shared/spoken-line.ts'
import { provideButtonBar, type ButtonBar } from './bar-context.ts'
import { explainGrayButtons } from './gray-buttons.ts'
import { announceSwitches } from './switch-announcement.ts'
import { guardTextFocus } from './text-focus-guard.ts'

/**
 * Lets the component that is being set up be a bar: its buttons look alike, gray ones say why, and people stay in their
 * text while they use them.
 *
 * @param element - Element of the bar.
 * @param status - Sentence of the app about what has changed. Once it is taken over, the model is empty again, so that
 *   people hear the same sentence twice if it happens twice.
 * @param bar - What the buttons have to know.
 * @returns What the line of the bar says, from which screen readers read.
 */
export function useButtonBar(
  element: Readonly<ShallowRef<HTMLElement | null>>,
  status: Ref<string>,
  bar: ButtonBar,
): Readonly<Ref<string>> {
  /**
   * What ends all listening.
   */
  const end = new AbortController()

  const line = useSpokenLine()

  provideButtonBar(bar)

  onMounted(() => {
    guardTextFocus(element.value!, end.signal)
    announceSwitches(element.value!, line, end.signal)
    explainGrayButtons(element.value!, line, end.signal)
  })
  onBeforeUnmount(() => end.abort())

  watch(status, (sentence) => {
    if (!sentence) return
    line.say(sentence)
    status.value = ''
  })

  return line.words
}
