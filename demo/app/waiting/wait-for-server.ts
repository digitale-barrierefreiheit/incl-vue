/**
 * Time that a real app needs for the answer of its server. The demo has none, but shows what people see meanwhile.
 *
 * @module
 */

/**
 * Time in milliseconds that the invented server needs.
 */
const ANSWER_TIME = 1200

/**
 * Waits as long as a server would need.
 *
 * @returns Nothing, once the answer would be there.
 */
export function waitForServer(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ANSWER_TIME)
  })
}
