/**
 * The look of the frame as a group of radio buttons knows it.
 *
 * @module
 */
import type { WritableComputedRef } from 'vue'
import { readVariant } from './frame-choices.ts'
import { useFrameChoices } from './use-frame-choices.ts'

/**
 * Gives access to the look of the frame.
 *
 * @returns The value of the look, which a choice among `VARIANTS` changes.
 */
export function useVariantChoice(): WritableComputedRef<string> {
  const choices = useFrameChoices()
  return computed({
    get: () => choices.value.variant,
    set: (value) => {
      choices.value.variant = readVariant(value)
    },
  })
}
