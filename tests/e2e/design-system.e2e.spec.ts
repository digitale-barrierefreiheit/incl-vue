/**
 * Checks the contract with the CSS package of the design system, so that a renamed class does not go
 * unnoticed.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { PATHS, test } from './pages.ts'
import { findUnknownClasses } from './unknown-classes.ts'

for (const path of PATHS) {
  test(`${path} uses only classes of the design system`, async ({ page }) => {
    await page.goto(path)
    expect(await findUnknownClasses(page)).toEqual([])
  })
}
