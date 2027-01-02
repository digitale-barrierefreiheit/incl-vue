/**
 * Checks the pages of the demo for barriers that a machine can find, in light and in dark mode, in every look of the frame
 * and in a narrow window.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { VARIANTS } from '../../demo/app/frame/variants.ts'
import { findClickableTexts, findProblems, measureOverflow } from '../e2e/barriers.ts'
import { openPage, test } from '../e2e/pages.ts'
import { chooseVariant } from './frame.ts'
import { PATHS } from './pages.ts'

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in ${colorScheme} mode`, () => {
    test.use({ colorScheme })

    for (const path of PATHS) {
      test(`${path} breaks no rule`, async ({ page }) => {
        await openPage(page, path)
        expect(await findProblems(page)).toEqual([])
      })
    }

    for (const { value, name } of VARIANTS) {
      test(`the frame „${name}“ breaks no rule`, async ({ page }) => {
        await openPage(page, 'buecherei/maengel/')
        await chooseVariant(page, value)
        expect(await findProblems(page)).toEqual([])
      })
    }
  })
}

for (const path of PATHS) {
  test(`${path} lets only links and controls listen for clicks`, async ({ page }) => {
    await openPage(page, path)
    expect(await findClickableTexts(page)).toEqual([])
  })

  test(`${path} has room in a window of 320 pixels`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await openPage(page, path)
    expect(await measureOverflow(page)).toBe(0)
  })
}
