/**
 * Passwords that suggestions have replaced, and the way back to them.
 *
 * @module
 */

/**
 * Password as it stands in the field.
 */
export interface PasswordState {
  /** The password. */
  password: string
  /** Whether everyone can read it. */
  isShown: boolean
  /** Whether the component has suggested it, and nobody has changed it since. */
  isSuggested: boolean
}

/**
 * One step back.
 */
export interface StepBack {
  /** The password that comes back. */
  previous: PasswordState
  /** Passwords that can come back after it. */
  replaced: PasswordState[]
}

/**
 * Keeps a password that a suggestion is about to replace.
 *
 * @param replaced - Passwords that have been replaced so far, the last one at the end.
 * @param current - Password in the field. An empty field is nothing to bring back.
 * @returns All passwords that can come back.
 */
export function remember(replaced: PasswordState[], current: PasswordState): PasswordState[] {
  return current.password ? [...replaced, current] : replaced
}

/**
 * Goes one step back. The password in the field goes to the other end of the row: after the oldest one it stands there
 * again, so that nothing gets lost.
 *
 * @param replaced - Passwords that can come back, at least one.
 * @param current - Password in the field.
 * @returns The password that comes back, and those that can come back after it.
 */
export function goBack(replaced: PasswordState[], current: PasswordState): StepBack {
  return {
    previous: replaced.at(-1)!,
    replaced: current.password ? [current, ...replaced.slice(0, -1)] : replaced,
  }
}
