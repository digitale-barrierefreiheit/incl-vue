/**
 * Addresses for the entries that people make.
 *
 * @module
 */

/**
 * Letters that an address spells out.
 */
const SPELLED_OUT: Record<string, string> = { ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss' }

/**
 * Makes an address of the name of an entry.
 *
 * @param name - Name that people read.
 * @param takenSlugs - Addresses that other entries have already.
 * @returns An address of its own, in small letters and with hyphens.
 */
export function nameAddress(name: string, takenSlugs: string[]): string {
  const words = name.toLocaleLowerCase('de').replace(/[äöüß]/g, (letter) => SPELLED_OUT[letter]!)
  const address = words.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'eintrag'
  let number = 2
  let free = address
  while (takenSlugs.includes(free)) free = `${address}-${number++}`
  return free
}
