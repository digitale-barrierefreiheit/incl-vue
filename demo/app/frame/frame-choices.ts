/**
 * What people choose for the frame of the demo, and how the browser remembers it.
 *
 * @module
 */
import { VARIANTS, type Variant } from './variants.ts'

/**
 * Choices for the frame.
 */
export interface FrameChoices {
  /** Look of the frame. */
  variant: Variant['value']
  /** Whether the organisation stands at the top of the column. */
  tenantInColumn: boolean
  /** Whether the app says that it is a test environment. */
  testEnvironment: boolean
}

/**
 * Frame before anyone has chosen something.
 */
export const USUAL_CHOICES: FrameChoices = {
  variant: 'plain',
  tenantInColumn: false,
  testEnvironment: false,
}

/**
 * Turns text into a value, whatever somebody else has stored there.
 *
 * @param stored - Text from the browser, or `null` if there is none.
 * @returns The value, an empty object if the text says nothing useful.
 */
function parse(stored: string | null): Partial<Record<keyof FrameChoices, unknown>> {
  try {
    return Object(JSON.parse(stored ?? '{}'))
  } catch {
    return {}
  }
}

/**
 * Reads the look of the frame, whatever the value is.
 *
 * @param value - Value of a radio button or from the browser.
 * @returns The look with this value, or the usual one if there is none.
 */
export function readVariant(value: unknown): Variant['value'] {
  return VARIANTS.find((variant) => variant.value === value)?.value ?? USUAL_CHOICES.variant
}

/**
 * Reads the choices that the browser has remembered.
 *
 * @param stored - Text from the browser, or `null` if there is none.
 * @returns The choices. What cannot be read is as usual.
 */
export function readChoices(stored: string | null): FrameChoices {
  const { variant, tenantInColumn, testEnvironment } = parse(stored)
  return {
    variant: readVariant(variant),
    tenantInColumn: tenantInColumn === true,
    testEnvironment: testEnvironment === true,
  }
}

/**
 * Writes the choices as the browser remembers them.
 *
 * @param choices - What people have chosen.
 * @returns The text to store.
 */
export function writeChoices(choices: FrameChoices): string {
  return JSON.stringify(choices)
}
