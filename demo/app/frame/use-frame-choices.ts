/**
 * Choices for the frame that every part of the demo shares.
 *
 * @module
 */
import type { Ref } from 'vue'
import { USUAL_CHOICES, type FrameChoices } from './frame-choices.ts'

/**
 * Gives access to the choices for the frame.
 *
 * @returns The choices, which change the frame at once.
 */
export function useFrameChoices(): Ref<FrameChoices> {
  return useState('frame-choices', () => ({ ...USUAL_CHOICES }))
}
