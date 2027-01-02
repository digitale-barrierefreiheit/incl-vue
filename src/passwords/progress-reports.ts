/**
 * Tells everyone who does not see the check marks how far a new password is: once they pause while they write, or go on
 * to something else, and every state only once.
 *
 * @module
 */
import { nextTick, onBeforeUnmount, onMounted } from 'vue'
import { watchTyping } from '../shared/typing-watch.ts'

/**
 * Field whose progress is reported.
 */
export interface ReportedField {
  /** Returns the input with the password. */
  getInput: () => HTMLInputElement
  /** Takes over what stands in the input. A program for speech input may have changed it without telling the page. */
  readInput: () => void
  /** Returns the sentence about the password as it is now, or an empty text if there is nothing to say. */
  describe: () => string
  /** Says a sentence. */
  say: (sentence: string) => void
}

/**
 * Reports of a field.
 */
export interface ProgressReports {
  /** Notes that nobody has to hear how far the password is now. */
  skip: () => void
  /** Forgets everything that people have heard so far. */
  forget: () => void
}

/**
 * Reports the progress of the field that is being set up.
 *
 * @param field - The field.
 * @returns Its reports.
 */
export function useProgressReports(field: ReportedField): ProgressReports {
  /**
   * What people know already.
   */
  let known = ''

  /**
   * Stops watching the input.
   */
  let stopWatching = (): void => undefined

  /**
   * Says how far the password is, unless people know it already.
   */
  async function report(): Promise<void> {
    field.readInput()
    await nextTick()
    const progress = field.describe()
    if (progress === known) return
    known = progress
    field.say(progress)
  }

  /**
   * Watches the input while people write there.
   */
  function watchInput(): void {
    stopWatching()
    stopWatching = watchTyping(field.getInput(), {
      onLook: field.readInput,
      onPause: () => void report(),
      onLeave: () => stopWatching(),
    })
  }

  /**
   * Reports when the focus leaves the whole field, and not only the window or the input for a button in the field.
   *
   * @param event - Focus that leaves something in the field.
   */
  function reportOnLeaving({ target, currentTarget, relatedTarget }: FocusEvent): void {
    const staysInField = (currentTarget as Element).contains(relatedTarget as Node | null)
    if (target !== document.activeElement && !staysInField) void report()
  }

  onMounted(() => {
    const input = field.getInput()
    input.addEventListener('focus', watchInput)
    input.closest<HTMLElement>('.field')!.addEventListener('focusout', reportOnLeaving)
    if (input === document.activeElement) watchInput()
  })
  onBeforeUnmount(() => stopWatching())

  return {
    skip: () => {
      known = field.describe()
    },
    forget: () => {
      known = ''
    },
  }
}
