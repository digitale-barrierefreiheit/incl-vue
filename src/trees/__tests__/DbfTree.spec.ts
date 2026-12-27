/**
 * Checks the tree with its branches and entries: their HTML, as the manual prescribes it, and the warning for
 * developers.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Shows a tree and waits until it has opened the branches that are open when a page loads.
 *
 * @param template - Template of the tree.
 * @returns The mounted tree.
 */
async function showTree(template: string): Promise<VueWrapper> {
  const tree = mountExample(template)
  await flushPromises()
  return tree
}

/**
 * Reads the HTML of a tree in canonical form.
 *
 * @param tree - Mounted tree.
 * @returns The HTML.
 */
function readHtml(tree: VueWrapper): string {
  return canonicalize(tree.html({ raw: true }))
}

/**
 * Puts an entry into branches that lie in one another.
 *
 * @param titles - Titles of the branches from the outermost one on.
 * @returns The template of the tree.
 */
function nest(...titles: string[]): string {
  const content = titles.reduceRight(
    (inner, title) => `<DbfTreeBranch title="${title}">${inner}</DbfTreeBranch>`,
    '<DbfTreeLink to="/logo">Logo</DbfTreeLink>',
  )
  return `<DbfTree>${content}</DbfTree>`
}

describe('DbfTree', () => {
  it('shows lists in lists, of which the first branch is open', async () => {
    const tree = await showTree(`
      <DbfTree>
        <DbfTreeBranch title="Bildmarke">
          <DbfTreeLink
            to="/brand/logo/logo_light.svg"
            :file="{ format: 'SVG', bytes: 5616 }">
            Bildmarke für helle Flächen
          </DbfTreeLink>
          <DbfTreeBranch title="Einfarbige Fassungen">
            <DbfTreeLink
              to="/brand/logo/logo_blue.svg"
              :file="{ format: 'SVG', bytes: 5851 }">
              Bildmarke in Blau
            </DbfTreeLink>
          </DbfTreeBranch>
        </DbfTreeBranch>
        <DbfTreeBranch title="Profilbilder">
          <DbfTreeLink
            to="/brand/logo/avatar_light.svg"
            :file="{ format: 'SVG', bytes: 6042 }">
            Profilbild auf Weiß
          </DbfTreeLink>
        </DbfTreeBranch>
      </DbfTree>`)
    expect(readHtml(tree)).toBe(
      canonicalize(`
        <ul class="tree" role="list">
          <li>
            <details class="tree-branch" open>
              <summary class="tree-title">Bildmarke</summary>
              <ul class="tree-list" role="list">
                <li>
                  <a class="tree-entry file-link" href="/brand/logo/logo_light.svg">Bildmarke für helle
                    Flächen <span class="file-link-details">(SVG, 5&#8239;KB)</span></a>
                </li>
                <li>
                  <details class="tree-branch">
                    <summary class="tree-title">Einfarbige Fassungen</summary>
                    <ul class="tree-list" role="list">
                      <li>
                        <a class="tree-entry file-link" href="/brand/logo/logo_blue.svg">Bildmarke in
                          Blau <span class="file-link-details">(SVG, 6&#8239;KB)</span></a>
                      </li>
                    </ul>
                  </details>
                </li>
              </ul>
            </details>
          </li>
          <li>
            <details class="tree-branch">
              <summary class="tree-title">Profilbilder</summary>
              <ul class="tree-list" role="list">
                <li>
                  <a class="tree-entry file-link" href="/brand/logo/avatar_light.svg">Profilbild auf
                    Weiß <span class="file-link-details">(SVG, 6&#8239;KB)</span></a>
                </li>
              </ul>
            </details>
          </li>
        </ul>`),
    )
  })

  it('marks the current entry and the titles of all branches in which it lies', async () => {
    const tree = await showTree(`
      <DbfTree>
        <DbfTreeBranch title="Bildmarke">
          <DbfTreeLink to="/hell">Bildmarke für helle Flächen</DbfTreeLink>
          <DbfTreeBranch title="Einfarbige Fassungen">
            <DbfTreeLink to="/blau" current>Bildmarke in Blau</DbfTreeLink>
          </DbfTreeBranch>
        </DbfTreeBranch>
      </DbfTree>`)
    expect(readHtml(tree)).toBe(
      canonicalize(`
        <ul class="tree" role="list">
          <li>
            <details class="tree-branch" open>
              <summary class="tree-title" aria-current="true">Bildmarke</summary>
              <ul class="tree-list" role="list">
                <li><a class="tree-entry" href="/hell">Bildmarke für helle Flächen</a></li>
                <li>
                  <details class="tree-branch" open>
                    <summary class="tree-title" aria-current="true">Einfarbige Fassungen</summary>
                    <ul class="tree-list" role="list">
                      <li>
                        <a class="tree-entry" href="/blau" aria-current="true">Bildmarke in Blau</a>
                      </li>
                    </ul>
                  </details>
                </li>
              </ul>
            </details>
          </li>
        </ul>`),
    )
  })

  it('shows triangles instead of the angles where an app asks for them', async () => {
    const tree = await showTree('<DbfTree triangles />')
    expect(tree.get('ul').classes()).toEqual(['tree', 'tree-with-triangles'])
  })

  it('passes attributes on to the elements that they are about', async () => {
    const tree = await showTree(`
      <DbfTree aria-label="Dateien">
        <DbfTreeBranch title="Press kit" lang="en">
          <DbfTreeLink to="/logo" rel="nofollow">Logo</DbfTreeLink>
        </DbfTreeBranch>
      </DbfTree>`)
    expect(tree.get('.tree').attributes('aria-label')).toBe('Dateien')
    expect(tree.get('details').attributes('lang')).toBe('en')
    expect(tree.get('a').attributes('rel')).toBe('nofollow')
    tree.findAll('li').forEach((item) => expect(item.attributes()).toEqual({}))
  })

  it('takes an entry on the third level without a warning', async () => {
    await showTree(nest('Marke', 'Logo'))
    expect(console.warn).not.toHaveBeenCalled()
  })

  it.each([['Marke, Logo, Alte Fassungen'], ['Marke, Logo, Alte Fassungen, 2019']])(
    'warns once about a fourth level: %s',
    async (titles) => {
      await showTree(nest(...titles.split(', ')))
      expect(console.warn).toHaveBeenCalledOnce()
      expectWarning('A tree has three levels at most')
    },
  )
})
