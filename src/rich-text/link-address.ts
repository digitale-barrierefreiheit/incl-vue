/**
 * Addresses to which the links of a text lead. People type or paste them, often without their beginning.
 *
 * @module
 */

/**
 * Beginning of an address that needs nothing more: of a page, a mail or a call, or of a place on the own website.
 */
const WHOLE_ADDRESS = /^(https?:\/\/(?!https?:)|(mailto|tel):.|\/|#.)/i

/**
 * Email address without the beginning that a link needs.
 */
const EMAIL_ADDRESS = /^[^/:@]+@[^/:@]+$/

/**
 * Address of a page without its beginning, such as `www.w3.org`.
 */
const PAGE_ADDRESS = /^[^/:@]+\.[^/:@.]+([/?#:].*)?$/

/**
 * Words that are an address beyond doubt. The name of a file such as `AGENTS.md` is none, although it looks like a page.
 */
const SURE_ADDRESS = /^(https?:\/\/|www\.|mailto:)\S+$|^[^\s@]+@[^\s@]+\.\w+$/i

/**
 * Completes the address that people have typed, so that a link leads there.
 *
 * @param words - What they have typed.
 * @returns The whole address, or an empty text if the words are none.
 */
export function completeAddress(words: string): string {
  const address = words.trim()
  if (/\s/.test(address)) return ''
  const isEmail = EMAIL_ADDRESS.test(address)
  if (!isEmail && !WHOLE_ADDRESS.test(address)) {
    return PAGE_ADDRESS.test(address) ? `https://${address}` : ''
  }
  const whole = isEmail ? `mailto:${address}` : address
  return URL.canParse(whole, location.href) ? whole : ''
}

/**
 * Tells whether pasted words are an address beyond doubt, so that they may become a link without a question.
 *
 * @param words - The words, without space around them.
 * @returns Whether they are.
 */
export function isSurelyAddress(words: string): boolean {
  return SURE_ADDRESS.test(words)
}
