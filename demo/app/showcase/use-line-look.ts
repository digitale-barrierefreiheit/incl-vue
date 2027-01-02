/**
 * Line of text with everything that the buttons of a bar do to it.
 *
 * @module
 */
import type { ComputedRef, Ref } from 'vue'
import { describeStep, PLAIN_LINE, type LineLook } from './line-look.ts'

/**
 * Line of text and what people can do with it.
 */
export interface ChangeableLine {
  /** Look of the line. */
  look: ComputedRef<LineLook>
  /** Why nothing can be taken back, as long as that is so. */
  undoReason: ComputedRef<string | undefined>
  /** Why nothing can be repeated, as long as that is so. */
  redoReason: ComputedRef<string | undefined>
  /** Sentence about the last step back or forward. */
  lastChange: Ref<string>
  /** Gives the line another look. */
  change: (part: Partial<LineLook>) => void
  /** Makes something else out of the line, or a paragraph again. */
  switchKind: (kind: LineLook['kind']) => void
  /** Goes one look back or forward. */
  step: (by: -1 | 1) => void
}

/**
 * Holds all looks of a line since the page has opened.
 *
 * @returns The line and what people can do with it.
 */
export function useLineLook(): ChangeableLine {
  const looks = ref([PLAIN_LINE])
  const place = ref(0)
  const lastChange = ref('')
  const look = computed(() => looks.value[place.value]!)

  /**
   * Gives the line another look, from which „Rückgängig“ leads back.
   *
   * @param part - What changes.
   */
  function change(part: Partial<LineLook>): void {
    looks.value = [...looks.value.slice(0, place.value + 1), { ...look.value, ...part }]
    place.value += 1
  }

  return {
    look,
    undoReason: computed(() =>
      place.value > 0 ? undefined : 'Es gibt nichts rückgängig zu machen.',
    ),
    redoReason: computed(() =>
      place.value < looks.value.length - 1 ? undefined : 'Es gibt nichts zu wiederholen.',
    ),
    lastChange,
    change,
    switchKind: (kind) => change({ kind: look.value.kind === kind ? 'paragraph' : kind }),
    step: (by) => {
      const before = look.value
      place.value += by
      lastChange.value = describeStep(before, look.value)
    },
  }
}
