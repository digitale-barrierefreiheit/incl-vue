/**
 * Checks which addresses count as other websites.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { leadsToOtherWebsite } from '../website.ts'

describe('leadsToOtherWebsite', () => {
  it.each([
    'https://www.w3.org/TR/WCAG22/',
    'http://example.org',
    'HTTPS://EXAMPLE.ORG/',
    '//example.org/path',
    'https://example.org:8443/',
    'https://digitale-barrierefreiheit.org.example.org/',
    'https://not-digitale-barrierefreiheit.org/',
  ])('finds another website behind %s', (address) => {
    expect(leadsToOtherWebsite(address)).toBe(true)
  })

  it.each([
    'https://digitale-barrierefreiheit.org',
    'https://Digitale-Barrierefreiheit.org/satzung',
    'https://design.digitale-barrierefreiheit.org/komponenten/',
    '//digitale-barrierefreiheit.org/',
    '/marke/farben',
    '/weiter?ziel=https://example.org',
    '#abschnitt',
    'mailto:info@example.org',
    'tel:+4991112345',
  ])('finds no other website behind %s', (address) => {
    expect(leadsToOtherWebsite(address)).toBe(false)
  })
})
