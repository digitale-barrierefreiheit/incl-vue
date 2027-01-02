/**
 * Checks that the demo uses nothing but the CSS of the design system and the few rules for the strip above it.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { openPage, test } from '../e2e/pages.ts'
import { findUnknownClasses } from '../e2e/unknown-classes.ts'
import { PATHS } from './pages.ts'

for (const path of PATHS) {
  test(`${path} uses only classes that the CSS knows`, async ({ page }) => {
    await openPage(page, path)
    expect(await findUnknownClasses(page)).toEqual([])
  })
}
