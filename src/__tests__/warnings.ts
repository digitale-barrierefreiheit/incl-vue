/**
 * Checks the warnings that tell developers about a wrong use of a component.
 *
 * @module
 */
import { expect, vi } from 'vitest'

/**
 * Expects that a component has warned, and forgets its warnings, so that only unexpected ones let
 * the test fail.
 *
 * @param message - Part of the warning.
 */
export function expectWarning(message: string): void {
  const warnings = vi.mocked(console.warn).mock.calls.map(([warning]) => String(warning))
  expect(warnings).toContainEqual(expect.stringContaining(message))
  vi.mocked(console.warn).mockClear()
}
