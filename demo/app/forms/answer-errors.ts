/**
 * Errors in the answers of a form.
 *
 * @module
 */

/**
 * Error messages by the ids of the fields.
 */
export type AnswerErrors = Record<string, string>

/**
 * Tells whether any answer is wrong.
 *
 * @param errors - Errors of a form.
 * @returns Whether there is at least one.
 */
export function hasErrors(errors: AnswerErrors): boolean {
  return Object.keys(errors).length > 0
}
