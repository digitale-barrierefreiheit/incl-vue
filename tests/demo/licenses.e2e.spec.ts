/**
 * Tests that the demo brings the licenses of the programs of others along.
 *
 * @module
 */
import { expect, test } from '@playwright/test'

/**
 * Programs that the demo certainly holds: one of each project.
 */
const CERTAIN_PROGRAMS = [
  '@tiptap/core',
  '@vue/runtime-core',
  'nuxt',
  'prosemirror-model',
  'tailwindcss',
  'vue-router',
]

/**
 * Program in the list of licenses.
 */
interface ListedProgram {
  /** Name of its package. */
  name: string
  /** Its version, the name of its license and the whole text. */
  license: string
}

/**
 * Reads the programs in the list.
 *
 * @param list - Text of the list, a chapter for each program.
 * @returns The programs.
 */
function readPrograms(list: string): ListedProgram[] {
  const chapters = list.split(/^## /m).slice(1)
  return chapters.map((chapter) => ({ name: chapter.split(' - ')[0]!, license: chapter }))
}

test('the help leads to the licenses of all programs of others in the demo', async ({ page }) => {
  await page.goto('hilfe/')
  await page.getByText('Kann ich den Code sehen?').click()
  const link = page.getByRole('link', { name: /^Englische Lizenztexte/ })
  const response = await page.request.get(
    await link.evaluate(({ href }: HTMLAnchorElement) => href),
  )
  expect(response.ok()).toBe(true)

  const list = await response.body()
  const programs = readPrograms(list.toString('utf8'))
  expect(programs.map(({ name }) => name)).toEqual(expect.arrayContaining(CERTAIN_PROGRAMS))
  for (const { name, license } of programs) {
    expect(license, name).toMatch(
      /Permission (is hereby granted|to use, copy)|Redistribution and use/,
    )
  }

  const [, kilobytes] = (await link.innerText()).match(/TXT, (\d+)\sKB/)!
  expect(Math.abs(Number(kilobytes) * 1024 - list.length)).toBeLessThan(list.length / 10)
})
