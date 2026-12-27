/**
 * Checks which links of a navigation lead to the place where someone is, and how exactly.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { findClosest, matchDestination, readPage, type Destination } from '../destination.ts'

/**
 * Finds the mark of a link.
 *
 * @param to - Destination of the link.
 * @param address - Address of the page on which someone is.
 * @param sectionId - Id of the section that they are reading.
 * @returns The mark, or `undefined` without one.
 */
function findMark(to: string, address?: string, sectionId?: string): string | undefined {
  return matchDestination({ to }, { page: readPage(address), sectionId })?.mark
}

describe('a link', () => {
  it.each([
    ['/komponenten/navigation', '/komponenten/navigation'],
    ['/komponenten/', '/komponenten'],
    ['/komponenten', '/komponenten/'],
    ['/', '/'],
    ['/', '/?quelle=brief#start'],
    ['/termine', '/termine?seite=2'],
    ['/termine?ansicht=liste', '/termine?seite=2&ansicht=liste'],
    ['/über-uns', '/%C3%BCber-uns'],
    ['navigation', '/komponenten/navigation?x#y'],
  ])('to %s leads to the page %s', (to, address) => {
    expect(findMark(to, address)).toBe('page')
  })

  it.each([
    ['/komponenten/', '/komponenten/navigation'],
    ['/komponenten', '/komponenten/navigation/'],
    ['/kb/recht', '/kb/recht/bfsg/fristen'],
  ])('to %s leads to the area of the page %s', (to, address) => {
    expect(findMark(to, address)).toBe('area')
  })

  it.each([
    ['/', '/komponenten/navigation'],
    ['/komponenten', '/komponenten-alt/navigation'],
    ['/komponenten/navigation', '/komponenten/'],
    ['/termine?ansicht=liste', '/termine?ansicht=kalender'],
    ['/termine?ansicht=liste', '/termine/42?ansicht=liste'],
    ['/marke/logo#die-dateien', '/marke/logo'],
    ['https://digitale-barrierefreiheit.org/kb', '/kb'],
    ['//example.org/kb', '/kb'],
    ['mailto:info@digitale-barrierefreiheit.org', '/'],
    ['https://', '/kb'],
    ['/kb', undefined],
  ])('to %s does not lead to %s', (to, address) => {
    expect(findMark(to, address)).toBeUndefined()
  })

  it.each([
    ['#die-dateien', 'die-dateien', 'section'],
    ['/marke/logo#die-dateien', 'die-dateien', 'section'],
    ['/marke/logo/#die-dateien', 'die-dateien', 'section'],
    ['#h%C3%B6ren', 'hören', 'section'],
    ['#hören', 'hören', 'section'],
    ['#die-dateien', 'schutzraum', undefined],
    ['/marke/farben#die-dateien', 'die-dateien', undefined],
  ])('to %s while someone reads „%s“ gets the mark %s', (to, sectionId, mark) => {
    expect(findMark(to, '/marke/logo', sectionId)).toBe(mark)
  })

  it.each([
    ['/dateien/logo', 'page'],
    ['/dateien', undefined],
    ['#varianten', undefined],
  ])('to %s that counts only on its own page gets the mark %s', (to, mark) => {
    const place = { page: readPage('/dateien/logo'), sectionId: 'varianten' }
    expect(matchDestination({ to, isPageOnly: true }, place)?.mark).toBe(mark)
  })

  it('gets the mark that the app gives it, wherever someone is', () => {
    const place = { page: readPage('/kontakt'), sectionId: undefined }
    expect(matchDestination({ to: '/blog', current: 'area' }, place)?.mark).toBe('area')
    expect(matchDestination({ to: '/kontakt', current: 'none' }, place)).toBeUndefined()
  })
})

describe('the closest link', () => {
  /**
   * Finds the closest of several links.
   *
   * @param destinations - Destinations of the links, or whole links.
   * @param address - Address of the page on which someone is.
   * @param sectionId - Id of the section that they are reading.
   * @returns Destination of the closest link, or `undefined` if none leads to the place.
   */
  function findClosestOf(
    destinations: (string | Destination)[],
    address: string,
    sectionId?: string,
  ): string | undefined {
    const links = destinations.map((link) => (typeof link === 'string' ? { to: link } : link))
    return findClosest(links, { page: readPage(address), sectionId })?.to
  }

  it('is the one to the most exact area', () => {
    const areas = ['/', '/kb/', '/kb/recht/', '/kontakt']
    expect(findClosestOf(areas, '/kb/recht/bfsg')).toBe('/kb/recht/')
    expect(findClosestOf(areas, '/kb/overlays')).toBe('/kb/')
    expect(findClosestOf(areas, '/')).toBe('/')
    expect(findClosestOf(areas, '/impressum')).toBeUndefined()
  })

  it('is the one to the page rather than to its area, and to its section rather than to the page', () => {
    const links = ['/marke/', '/marke/logo', '/marke/logo#die-dateien']
    expect(findClosestOf(links, '/marke/logo')).toBe('/marke/logo')
    expect(findClosestOf(links, '/marke/logo', 'die-dateien')).toBe('/marke/logo#die-dateien')
  })

  it('is the one that says more about the page', () => {
    const views = ['/termine', '/termine?ansicht=liste', '/termine?ansicht=kalender']
    expect(findClosestOf(views, '/termine?ansicht=liste')).toBe('/termine?ansicht=liste')
    expect(findClosestOf(views, '/termine?ansicht=woche')).toBe('/termine')
  })

  it('is the one that the app has marked', () => {
    const links = ['/kontakt', { to: '/verein', current: 'area' } as const]
    expect(findClosestOf(links, '/kontakt')).toBe('/verein')
  })
})
