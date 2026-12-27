/**
 * Words that a selection list brings itself. The app only says what its options are called.
 *
 * @module
 */
import { countNouns, type DbfNouns } from '../shared/nouns.ts'

/**
 * Space that keeps a number on the line of its word.
 */
const FIRM_SPACE = '\u00A0'

/**
 * Space that is as wide as a digit.
 */
const DIGIT_SPACE = '\u2007'

/**
 * What stands above the names of everything that is chosen.
 */
export const CHOSEN_LABEL = 'Ausgewählt:'

/**
 * What stands above the names of what is chosen besides that which a search has found.
 */
export const CHOSEN_BESIDES_LABEL = 'Schon ausgewählt:'

/**
 * Names the search of a list.
 *
 * @param nouns - What the options are called.
 * @returns Label such as „Sprache suchen“.
 */
export function nameSearch({ one }: DbfNouns): string {
  return `${one} suchen`
}

/**
 * Names the link that leads past a list.
 *
 * @param nouns - What the options are called.
 * @returns Words such as „Sprachen überspringen“.
 */
export function nameSkipLink({ many }: DbfNouns): string {
  return `${many} überspringen`
}

/**
 * Says why the first options stand before the others, if an app does not say it itself.
 *
 * @param nouns - What the options are called.
 * @returns Title such as „Häufige Sprachen“.
 */
export function nameFirstOptions({ many }: DbfNouns): string {
  return `Häufige ${many}`
}

/**
 * Says how many options a list has, and how many of them are chosen.
 *
 * @param all - Number of the options.
 * @param chosen - Number of the chosen ones.
 * @param nouns - What the options are called.
 * @returns Words such as „29 Sprachen, 2 ausgewählt“.
 */
export function countChosenOptions(all: number, chosen: number, nouns: DbfNouns): string {
  const chosenNumber = chosen === 0 ? 'nichts ' : `${chosen}${FIRM_SPACE}`
  return `${countNouns(all, nouns)}, ${chosenNumber}ausgewählt`
}

/**
 * Says how many options a search has found.
 *
 * @param found - Number of the options that fit.
 * @param nouns - What the options are called.
 * @param otherAnswer - Name of the chosen option if it does not fit and stands in the list all the same, or more
 *   would stand there than the number says.
 * @returns Words such as „2 Sprachen gefunden“.
 */
export function countFoundOptions(found: number, nouns: DbfNouns, otherAnswer?: string): string {
  const result = found === 0 ? 'Nichts gefunden' : `${countNouns(found, nouns)} gefunden`
  return otherAnswer === undefined ? result : `${result}, ausgewählt ist ${otherAnswer}`
}

/**
 * Names the rest of a list, which follows the first options.
 *
 * @param number - Number of the options in the rest.
 * @param nouns - What the options are called.
 * @returns Title such as „21 weitere Sprachen“.
 */
export function nameRest(number: number, { many }: DbfNouns): string {
  return `${number} weitere ${many}`
}

/**
 * Names the closed rest of a list. As long as rows stand below its title, it says how many of them are chosen, and
 * always takes the same room: otherwise the rows could move when people choose one.
 *
 * @param number - Number of the options in the rest.
 * @param below - What stands below the title.
 * @param below.chosen - Number of the chosen options.
 * @param below.rows - Number of the rows, which is the largest that `chosen` can reach.
 * @param nouns - What the options are called.
 * @returns Title such as „21 weitere Sprachen, 1 ausgewählt“.
 */
export function nameClosedRest(
  number: number,
  { chosen, rows }: Record<'chosen' | 'rows', number>,
  nouns: DbfNouns,
): string {
  if (rows === 0) return nameRest(number, nouns)
  const chosenNumber = `${chosen}`.padStart(`${rows}`.length, DIGIT_SPACE)
  return `${nameRest(number, nouns)}, ${chosenNumber}${FIRM_SPACE}ausgewählt`
}
