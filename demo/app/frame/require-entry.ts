/**
 * Entry that the address of a page names.
 *
 * @module
 */

/**
 * Shows the page for missing entries if an address names one that does not exist, such as one that somebody has deleted.
 *
 * @param entry - What has been found.
 * @returns The entry.
 * @throws An error with the status 404 if there is none.
 */
export function requireEntry<T>(entry: T | undefined): T {
  if (entry === undefined) throw createError({ status: 404, fatal: true })
  return entry
}
