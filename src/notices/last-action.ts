/**
 * Remembers what people did last: which button or field they used, and whether they still wait for the
 * result or have gone on. The rules are those of the script that the manual shows for websites without
 * Vue.
 *
 * @module
 */
import { onBeforeUnmount, onMounted, shallowReadonly, shallowRef, type ShallowRef } from 'vue'

/**
 * What a notice can learn about the last action of people.
 */
export interface LastAction {
  /** Button or field that people used last, whether or not they have gone on since. */
  lastUsed: Readonly<ShallowRef<HTMLElement | null>>
  /**
   * Finds the button or field with which people have started the action whose result they wait for.
   *
   * @returns The field if they have pressed the Enter key in it, otherwise the button or choice; `null`
   *   if they wait for nothing, for example because they have gone on.
   */
  findTrigger(): HTMLElement | null
  /**
   * Lets another button or field stand for the one with which people have started their action, because
   * that one is about to leave the page.
   *
   * @param control - Button or field that has the focus now.
   */
  replaceTrigger(control: HTMLElement): void
}

/**
 * Buttons and choices, with which people start an action. Links lead somewhere and start nothing.
 */
const CONTROLS = 'button, [type="submit"], [type="checkbox"], [type="radio"]'

/**
 * Fields. The focus stays in them when people press the Enter key there to send a form.
 */
const FIELDS = 'input, select, textarea'

/**
 * Keys that scroll the page or move the focus. The others stop a screen reader, belong to a magnifier or
 * move nothing.
 */
const MOVING_KEYS = /^(Tab|Arrow|Page|Home|End| )/

/**
 * Notices on the page. Without one, nobody has to know what people do.
 */
const notices = new Set<symbol>()

/**
 * Button or field that people used last.
 */
const lastUsed = shallowRef<HTMLElement | null>(null)

/**
 * Button or choice with which people have started an action, as long as they wait for its result.
 */
let pressed: HTMLElement | null = null

/**
 * Element that had the focus when they did so.
 */
let focusedAtPress: Element | null = null

/**
 * What ends the observation of the page, as long as it goes on.
 */
let observation: AbortController | undefined

/**
 * Finds the field with the focus.
 *
 * @returns The field, or `null` if the focus is somewhere else.
 */
function findFocusedField(): HTMLElement | null {
  const focused = document.activeElement
  return focused instanceof HTMLElement && focused.matches(FIELDS) ? focused : null
}

/**
 * Finds the button or field with which people have started the action whose result they wait for. They
 * have gone on if the focus is in another field by now, also without a key or a click, as programs for
 * speech input move it.
 *
 * @returns The field if they have pressed the Enter key in it, otherwise the button or choice; `null` if
 *   they wait for nothing.
 */
function findTrigger(): HTMLElement | null {
  const field = findFocusedField()
  if (!pressed || !field) return pressed
  return field === focusedAtPress || field === pressed ? field : null
}

/**
 * Lets another button or field stand for the one with which people have started their action.
 *
 * @param control - Button or field that has the focus now.
 */
function replaceTrigger(control: HTMLElement): void {
  lastUsed.value = control
  if (!pressed) return
  pressed = control
  focusedAtPress = control
}

/**
 * Notes that people have gone on and wait for nothing any more.
 */
function goOn(): void {
  pressed = null
}

/**
 * Notes what people have pressed. Safari gives a clicked button no focus, so the focus alone would not
 * tell. The Enter key in a field counts as a click on the button that sends the form.
 *
 * @param event - Click anywhere on the page.
 */
function notePress({ target }: MouseEvent): void {
  pressed = target instanceof Element ? target.closest<HTMLElement>(CONTROLS) : null
  focusedAtPress = document.activeElement
  if (pressed) lastUsed.value = findFocusedField() ?? pressed
}

/**
 * Notes in which field people have written or chosen something.
 *
 * @param event - Change of a field.
 */
function noteInput({ target }: Event): void {
  if (target instanceof HTMLElement) lastUsed.value = target
}

/**
 * Observes what people do on the page.
 *
 * @returns What ends the observation.
 */
function observePage(): AbortController {
  const end = new AbortController()
  const options = { capture: true, passive: true, signal: end.signal }
  document.addEventListener('click', notePress, options)
  document.addEventListener('input', noteInput, options)
  document.addEventListener('beforeinput', goOn, options)
  document.addEventListener('keydown', ({ key }) => MOVING_KEYS.test(key) && goOn(), options)
  document.addEventListener('wheel', ({ ctrlKey: zooms }) => !zooms && goOn(), options)
  document.addEventListener('touchmove', ({ touches }) => touches.length < 2 && goOn(), options)
  return end
}

/**
 * Notes that a notice has left the page. With the last one, everything is forgotten.
 *
 * @param notice - The notice that has left.
 */
function leavePage(notice: symbol): void {
  notices.delete(notice)
  if (notices.size > 0) return
  observation?.abort()
  observation = undefined
  lastUsed.value = null
  goOn()
}

/**
 * Lets the notice that is being set up know what people do as long as it is on the page.
 *
 * @returns What it can learn about their last action.
 */
export function useLastAction(): LastAction {
  const notice = Symbol('notice')
  onMounted(() => {
    notices.add(notice)
    observation ??= observePage()
  })
  onBeforeUnmount(() => leavePage(notice))
  return { lastUsed: shallowReadonly(lastUsed), findTrigger, replaceTrigger }
}
