/**
 * Line from which screen readers read what has changed in a password field.
 *
 * @module
 */
import { useSpokenLine, type SpokenLine } from '../shared/spoken-line.ts'

/**
 * Line that has said something last.
 */
let lastLine: SpokenLine | undefined

/**
 * Gives a line to the password field that is being set up. Where somebody changes a password, two fields stand on the
 * page: as soon as one of them says something, the line of the other is empty, so that nobody finds an old sentence there.
 *
 * @returns The line.
 */
export function usePasswordLine(): SpokenLine {
  const line = useSpokenLine()
  return {
    ...line,
    say(sentence) {
      lastLine?.clear()
      lastLine = line
      line.say(sentence)
    },
  }
}
