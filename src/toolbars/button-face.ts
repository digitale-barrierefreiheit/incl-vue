/**
 * What people see on a button: its symbol, its words or both. In a bar, that is the same for all buttons.
 *
 * @module
 */
import { computed, type ComputedRef } from 'vue'
import { findButtonBar } from './bar-context.ts'
import { KNOWN_SYMBOLS } from './known-symbols.ts'

/**
 * What a button shows.
 */
export interface ButtonFace {
  /** Name of its symbol, if it shows one. */
  icon?: string
  /** Whether only screen readers read its words, and a tooltip shows them. */
  hideLabel: boolean
}

/**
 * Decides what the button that is being set up shows. A bar with symbols alone leaves its word to every button whose
 * symbol not everyone knows.
 *
 * @param readFace - Reads what the app wants the button to show where it decides that itself.
 * @returns What it shows.
 */
export function useButtonFace(readFace: () => ButtonFace): ComputedRef<ButtonFace> {
  const bar = findButtonBar()
  return computed(() => {
    const { icon, hideLabel } = readFace()
    const labels = bar?.labels()
    if (labels === 'words') return { hideLabel: false }
    const isKnown = icon !== undefined && KNOWN_SYMBOLS.has(icon)
    return { icon, hideLabel: hideLabel || (labels === 'symbols' && isKnown) }
  })
}
