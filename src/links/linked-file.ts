/**
 * Describes the file that a link leads to, so that people can decide before they open it.
 *
 * @module
 */

/**
 * File that a link leads to.
 */
export interface LinkedFile {
  /** Name of the format as people know it, such as `PDF`. */
  format: string
  /** Size of the file in bytes. */
  bytes: number
}

/**
 * Number of bytes in a kilobyte, as the file managers of operating systems count.
 */
const BYTES_PER_KILOBYTE = 1024

/**
 * Number of bytes in a megabyte.
 */
const BYTES_PER_MEGABYTE = BYTES_PER_KILOBYTE * 1024

/**
 * Narrow no-break space, which keeps a number and its unit together on one line.
 */
const NARROW_NO_BREAK_SPACE = '\u202F'

/**
 * Writes megabytes the German way, with one decimal.
 */
const MEGABYTES = new Intl.NumberFormat('de', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  useGrouping: false,
})

/**
 * Writes the size of a file in the unit that people grasp best.
 *
 * @param bytes - Size of the file in bytes.
 * @returns Whole kilobytes, at least one, for a file below a megabyte, otherwise megabytes with one
 *   decimal.
 */
function describeSize(bytes: number): string {
  const kilobytes = Math.max(1, Math.round(bytes / BYTES_PER_KILOBYTE))
  if (kilobytes < BYTES_PER_KILOBYTE) return `${kilobytes}${NARROW_NO_BREAK_SPACE}KB`
  return `${MEGABYTES.format(bytes / BYTES_PER_MEGABYTE)}${NARROW_NO_BREAK_SPACE}MB`
}

/**
 * Describes a file with its format and size, as a link shows them behind its words.
 *
 * @param file - File that the link leads to.
 * @returns Format and size in brackets, such as `(PDF, 388 KB)`.
 */
export function describeFile({ format, bytes }: LinkedFile): string {
  return `(${format}, ${describeSize(bytes)})`
}
