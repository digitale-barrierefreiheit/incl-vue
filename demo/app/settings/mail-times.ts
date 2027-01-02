/**
 * Times at which the app can send its daily e-mail.
 *
 * @module
 */
import type { DbfOption } from '@digitale-barrierefreiheit/vue'

/**
 * First hour at which it can come.
 */
const FIRST_HOUR = 6

/**
 * Number of hours from which people can choose.
 */
const HOUR_COUNT = 14

/**
 * Every full hour of the day.
 */
export const MAIL_TIMES: DbfOption[] = Array.from({ length: HOUR_COUNT }, (_, index) => {
  const hour = String(FIRST_HOUR + index)
  return { value: hour, label: `${hour} Uhr` }
})
