/**
 * Tells the websites of the association from the websites of others.
 *
 * @module
 */

/**
 * Domain of the association, whose websites and their subdomains are never other websites.
 */
const OWN_DOMAIN = 'digitale-barrierefreiheit.org'

/**
 * Address of a page on the web, from its scheme to the end of its host.
 */
const WEB_ADDRESS = /^(?:https?:)?\/\/(?<host>[^/?#:]+)/i

/**
 * Tells whether an address leads to a website that does not belong to the association.
 *
 * @param address - Address or path that a link leads to.
 * @returns Whether the address names the host of another website; paths, `mailto:` and `tel:` name
 *   none.
 */
export function leadsToOtherWebsite(address: string): boolean {
  const host = WEB_ADDRESS.exec(address)?.groups?.host?.toLowerCase()
  return host !== undefined && host !== OWN_DOMAIN && !host.endsWith(`.${OWN_DOMAIN}`)
}
