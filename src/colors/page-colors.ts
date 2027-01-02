/**
 * Colors of a page: light or dark mode, and whether text and lines stand out more. Attributes of the root element tell the
 * CSS of the design system what people have chosen. Without them the settings of the device hold.
 *
 * This module also belongs to the script for the head of every page, so it needs nothing but the browser.
 *
 * @module
 */
import { readChoice, storeChoice } from '../shared/stored-choice.ts'

/**
 * Light mode, dark mode, or the one that the device is set to.
 */
export type ColorScheme = 'light' | 'auto' | 'dark'

/**
 * Name under which the browser keeps the chosen mode.
 */
const SCHEME_KEY = 'dbf-color-scheme'

/**
 * Name under which the browser keeps that people want more contrast.
 */
const CONTRAST_KEY = 'dbf-contrast'

/**
 * Word that stands for more contrast, in the browser and on the page.
 */
const MORE = 'more'

/**
 * Tells whether a word stands for a mode that people have chosen instead of the one of their device.
 *
 * @param word - What the browser or the page knows.
 * @returns Whether it is light or dark mode.
 */
function isOwnScheme(word: string | undefined): word is 'light' | 'dark' {
  return word === 'light' || word === 'dark'
}

/**
 * Reads the mode that people have chosen last, also on another page or in another tab.
 *
 * @returns The mode.
 */
export function readStoredScheme(): ColorScheme {
  const scheme = readChoice(SCHEME_KEY)
  return isOwnScheme(scheme) ? scheme : 'auto'
}

/**
 * Keeps the mode that people have chosen.
 *
 * @param scheme - The mode.
 */
export function storeScheme(scheme: ColorScheme): void {
  storeChoice(SCHEME_KEY, isOwnScheme(scheme) ? scheme : undefined)
}

/**
 * Reads the mode that the page shows.
 *
 * @returns The mode.
 */
export function readShownScheme(): ColorScheme {
  const { dbfColorScheme: scheme } = document.documentElement.dataset
  return isOwnScheme(scheme) ? scheme : 'auto'
}

/**
 * Shows a page in light or dark mode.
 *
 * @param scheme - The mode.
 */
export function showScheme(scheme: ColorScheme): void {
  const { dataset } = document.documentElement
  if (isOwnScheme(scheme)) dataset.dbfColorScheme = scheme
  else delete dataset.dbfColorScheme
}

/**
 * Reads whether people want more contrast.
 *
 * @returns Whether they have switched it on.
 */
export function readStoredContrast(): boolean {
  return readChoice(CONTRAST_KEY) === MORE
}

/**
 * Keeps whether people want more contrast.
 *
 * @param isMore - Whether they have switched it on.
 */
export function storeContrast(isMore: boolean): void {
  storeChoice(CONTRAST_KEY, isMore ? MORE : undefined)
}

/**
 * Lets text, lines and symbols of a page stand out more, or as usual.
 *
 * @param isMore - Whether they stand out more.
 */
export function showContrast(isMore: boolean): void {
  const { dataset } = document.documentElement
  if (isMore) dataset.dbfContrast = MORE
  else delete dataset.dbfContrast
}

/**
 * Shows the colors that people have chosen last.
 */
export function showStoredColors(): void {
  showScheme(readStoredScheme())
  showContrast(readStoredContrast())
}
