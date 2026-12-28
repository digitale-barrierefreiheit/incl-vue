/**
 * Checks what becomes of the addresses that people type or paste for a link.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { completeAddress, isSurelyAddress } from '../link-address.ts'

describe('completeAddress', () => {
  it.each([
    'https://w3.org/',
    'http://w3.org',
    'HTTPS://W3.org/',
    'mailto:name@example.org',
    'tel:+49911123456',
    '/marke/bilder',
    '#anfahrt',
  ])('leaves %s as it is', (address) => {
    expect(completeAddress(address)).toBe(address)
  })

  it.each([
    ['w3.org/WAI/', 'https://w3.org/WAI/'],
    ['www.w3.org?a=b#c', 'https://www.w3.org?a=b#c'],
    ['w3.org:8080', 'https://w3.org:8080'],
    ['münchen.de', 'https://münchen.de'],
    ['name@example.org', 'mailto:name@example.org'],
  ])('completes %s', (words, address) => {
    expect(completeAddress(words)).toBe(address)
  })

  it('leaves out the space around an address', () => {
    expect(completeAddress('  w3.org ')).toBe('https://w3.org')
  })

  it.each([
    '',
    'hier',
    'kein Link',
    'https://w3.org/ein Bild',
    'https://',
    'https:/w3.org',
    'https://https://w3.org/',
    'mailto:',
    'tel:',
    '#',
    'javascript:alert(1)',
    'data:text/html,x',
    'file:///etc/passwd',
  ])('takes „%s“ for no address', (words) => {
    expect(completeAddress(words)).toBe('')
  })
})

describe('isSurelyAddress', () => {
  it.each(['https://w3.org/', 'WWW.w3.org', 'mailto:name@example.org', 'name@example.org'])(
    'is sure about %s',
    (words) => {
      expect(isSurelyAddress(words)).toBe(true)
    },
  )

  it.each(['AGENTS.md', 'Nr.12', 'w3.org', 'Mehr auf www.w3.org', 'name@example'])(
    'is not sure about „%s“',
    (words) => {
      expect(isSurelyAddress(words)).toBe(false)
    },
  )
})
