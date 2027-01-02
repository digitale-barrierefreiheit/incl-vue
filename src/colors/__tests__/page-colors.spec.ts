/**
 * Checks that a page shows the colors that people have chosen before.
 *
 * @module
 */
import { afterEach, describe, expect, it } from 'vitest'
import {
  readShownScheme,
  readStoredContrast,
  readStoredScheme,
  showScheme,
  showStoredColors,
  storeContrast,
  storeScheme,
} from '../page-colors.ts'
import { forgetColors, readPageColors } from './forgotten-colors.ts'

describe('the colors of a page', () => {
  afterEach(forgetColors)

  it('are those of the device at first', () => {
    showStoredColors()
    expect(readPageColors()).toEqual({})
    expect(readShownScheme()).toBe('auto')
  })

  it.each(['light', 'dark'] as const)('last once people have chosen %s mode', (scheme) => {
    storeScheme(scheme)
    storeContrast(true)
    expect(readStoredScheme()).toBe(scheme)
    expect(readStoredContrast()).toBe(true)
    showStoredColors()
    expect(readPageColors()).toEqual({ dbfColorScheme: scheme, dbfContrast: 'more' })
    expect(readShownScheme()).toBe(scheme)
  })

  it('are those of the device again when people take everything back', () => {
    storeScheme('dark')
    storeContrast(true)
    showStoredColors()
    storeScheme('auto')
    storeContrast(false)
    expect(localStorage).toHaveLength(0)
    showStoredColors()
    expect(readPageColors()).toEqual({})
  })

  it('are those of the device where something unknown is stored', () => {
    localStorage.setItem('dbf-color-scheme', 'sepia')
    localStorage.setItem('dbf-contrast', 'less')
    showScheme('dark')
    showStoredColors()
    expect(readPageColors()).toEqual({})
  })
})
