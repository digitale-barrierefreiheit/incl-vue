/**
 * Checks the contract with the CSS package of the design system, so that a renamed class does not go
 * unnoticed.
 *
 * @module
 */
import { expect } from '@playwright/test'
import { PATHS, test } from './pages.ts'

/**
 * Lists the classes of the open page for which the style sheets have no rule, apart from those with which
 * Vue Router marks its links and Tiptap the text of an editor. It runs in the browser.
 *
 * @returns Names of the unknown classes.
 */
function listUnknownClasses(): string[] {
  const css = [...document.styleSheets]
    .flatMap((sheet) => [...sheet.cssRules])
    .map((rule) => rule.cssText)
    .join('\n')
  const known = new Set([...css.matchAll(/\.([a-z][\w-]*)/g)].map(([, name]) => name))
  const used = [...document.querySelectorAll('body [class]')].flatMap(({ classList }) => [
    ...classList,
  ])
  const foreign = /^(router-link-|tiptap$|ProseMirror)/
  return [...new Set(used)].filter((name) => !known.has(name) && !foreign.test(name))
}

for (const path of PATHS) {
  test(`${path} uses only classes of the design system`, async ({ page }) => {
    await page.goto(path)
    expect(await page.evaluate(listUnknownClasses)).toEqual([])
  })
}
