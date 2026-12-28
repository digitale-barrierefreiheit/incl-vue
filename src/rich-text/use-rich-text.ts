/**
 * Loads the text in which people write, together with Tiptap, only once its editor stands on the page, and puts it in the
 * place of the text area.
 *
 * @module
 */
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowReactive,
  shallowRef,
  watch,
  type Ref,
  type ShallowRef,
} from 'vue'
import type { ButtonStates, TextSwitch } from './buttons.ts'
import type { RichText } from './editing/rich-text.ts'
import { tellOfOtherText } from './other-text.ts'

/**
 * What the text needs from the component of the editor.
 */
export interface RichTextFrame {
  /** Element around toolbar, text and text area. */
  box: Readonly<ShallowRef<HTMLElement | null>>
  /** Id of the label. */
  labelId: Readonly<Ref<string>>
  /** The text as HTML, as the app knows it. */
  html: Readonly<Ref<string>>
  /** Switches that the toolbar has. */
  switches: Readonly<Ref<readonly TextSwitch[]>>
}

/**
 * What the component of the editor gets for it.
 */
export interface FramedRichText {
  /** The text, once it is there. */
  richText: Readonly<ShallowRef<RichText | undefined>>
  /** Whether it takes the place of the text area. */
  isReady: Readonly<Ref<boolean>>
  /** What the buttons of the toolbar show. */
  states: ButtonStates
  /** Sentence for screen readers about what has changed. */
  status: Ref<string>
  /** Whether something of the text would get lost once people change it. */
  losesSomething: Readonly<Ref<boolean>>
}

/**
 * Brings a text into the editor that is being set up. If its scripts do not come, people keep the text area.
 *
 * @param frame - What the text needs from the component of the editor.
 * @returns What the component gets for it.
 */
export function useRichText({ box, labelId, html, switches }: RichTextFrame): FramedRichText {
  const richText = shallowRef<RichText>()
  const isReady = ref(false)
  const states = shallowReactive<ButtonStates>({ on: [], gray: ['undo', 'redo'] })
  const status = ref('')
  const losesSomething = ref(false)

  /**
   * Finds a part of the editor.
   *
   * @param selector - Selector of the part.
   * @returns The part.
   */
  function find<Part extends HTMLElement>(selector: string): Part {
    return box.value!.querySelector<Part>(selector)!
  }

  /**
   * Puts the text in the place of the text area, unless the editor leaves the page meanwhile. People who have begun to
   * write there go on at the same place, also if they come back to the page and the browser has brought back their text.
   */
  async function takeOver(): Promise<void> {
    const { openRichText } = await import('./editing/rich-text.ts')
    const area = box.value?.querySelector('textarea')
    if (!area) return
    const caret = area.matches(':focus') ? area.selectionEnd : undefined
    tellOfOtherText(area, html.value)
    isReady.value = true
    await nextTick()
    if (!box.value) return
    richText.value = openRichText({
      label: document.getElementById(labelId.value)!,
      area,
      text: find('.rich-text-editor-text'),
      bar: find('.toolbar'),
      caret,
      listSwitches: () => switches.value,
      pressButton: (name) => find(`[data-command="${name}"]`).click(),
      say: (sentence) => (status.value = sentence),
      showButtons: (buttons) => Object.assign(states, buttons),
      warnOfLoss: (isLoss) => (losesSomething.value = isLoss),
    })
  }

  watch(html, (value) => richText.value?.replace(value))
  watch(switches, () => richText.value?.showButtons())
  onMounted(() => takeOver().catch(reportError))
  onBeforeUnmount(() => richText.value?.close())

  return { richText, isReady, states, status, losesSomething }
}
