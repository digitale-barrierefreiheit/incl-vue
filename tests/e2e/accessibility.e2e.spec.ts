/**
 * Checks every page of the test app against the rules of the WCAG that a machine can check, in light
 * and in dark mode, and in a window as narrow as a page enlarged to 400 %.
 *
 * @module
 */
import AxeBuilder from '@axe-core/playwright'
import { expect, type Page } from '@playwright/test'
import { openPage, PATHS, test } from './pages.ts'

/**
 * Rules for the levels A, AA and AAA in all versions of the WCAG.
 */
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag2aaa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * Lists the problems that a machine finds on a page.
 *
 * @param page - Page of the test app.
 * @returns The broken rules with the elements that break them.
 */
async function findProblems(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  return violations.flatMap(({ id, nodes }) => nodes.map(({ html }) => `${id}: ${html}`))
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`in ${colorScheme} mode`, () => {
    test.use({ colorScheme })

    for (const path of PATHS) {
      test(`${path} breaks no rule`, async ({ page }) => {
        await page.goto(path)
        expect(await findProblems(page)).toEqual([])
      })
    }

    test('/application breaks no rule while an error shows', async ({ page }) => {
      await openPage(page, '/application')
      await page.getByRole('button', { name: 'Antrag absenden' }).click()
      await expect(page.getByRole('alert')).toContainText('Der Antrag wurde nicht gesendet.')
      expect(await findProblems(page)).toEqual([])
    })
  })
}

test.describe('in a window of 320 pixels', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  for (const path of PATHS) {
    test(`${path} needs no scrolling to the side`, async ({ page }) => {
      await page.goto(path)
      const { clientWidth, scrollWidth } = await page
        .locator('html')
        .evaluate(({ clientWidth, scrollWidth }) => ({ clientWidth, scrollWidth }))
      expect(scrollWidth).toBe(clientWidth)
    })
  }
})
