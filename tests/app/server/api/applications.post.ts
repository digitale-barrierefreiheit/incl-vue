/**
 * Receives an application. The first two attempts fail, so that people try again.
 *
 * @module
 */

/**
 * Tells whether the application has arrived. The browser says which attempt it is.
 */
export default defineEventHandler((event) => ({
  hasArrived: Number(getQuery(event).attempt) > 2,
}))
