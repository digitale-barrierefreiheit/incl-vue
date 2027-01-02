/**
 * Answers about a new inspection, which all pages of the form share.
 *
 * @module
 */
import type { Ref } from 'vue'
import { NO_ANSWERS, type InspectionAnswers } from './answers.ts'

/**
 * Gives access to the answers. They stay as long as the page is not loaded again, also when people go back.
 *
 * @returns The answers.
 */
export function useAnswers(): Ref<InspectionAnswers> {
  return useState('inspection-answers', () => ({ ...NO_ANSWERS }))
}
