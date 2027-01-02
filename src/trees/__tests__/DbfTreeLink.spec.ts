/**
 * Checks the entries of a tree: where they lead, and which one is the current one.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { listMarks } from '../../__tests__/page-links.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { PAPERS } from './trees.ts'

/**
 * Shows a tree in an app that has already opened a page.
 *
 * @param address - Address of the page.
 * @param template - Template of the tree.
 * @param state - Values and functions that the template uses.
 * @returns The mounted tree.
 */
async function showTree(
  address: string,
  template: string,
  state?: Record<string, unknown>,
): Promise<VueWrapper> {
  const tree = mountExample(template, state, [await openRouter(address)])
  await flushPromises()
  return tree
}

describe('DbfTreeLink', () => {
  it.each([
    [`:file="{ format: 'PDF', bytes: 145_000 }"`, 'Satzung (PDF, 142\u202FKB)', 'file-link'],
    ['sign-in-required', 'Satzung (Anmeldung nötig)', 'link-protected'],
    ['', 'Satzung', undefined],
  ])('says where it leads, like every link: %s', async (attributes, words, symbol) => {
    const tree = await showTree(
      '/',
      `<DbfTree><DbfTreeLink to="/satzung" ${attributes}> Satzung </DbfTreeLink></DbfTree>`,
    )
    expect(tree.get('a').element.textContent).toBe(words)
    expect(tree.get('a').classes().toSorted()).toEqual(
      ['tree-entry', symbol].filter(Boolean).sort(),
    )
  })

  describe('is the current entry', () => {
    it.each([
      ['/papiere', ['Alle Papiere: true']],
      ['/papiere/satzung', ['Verein: true', 'Satzung: true']],
      ['/papiere/team?groesse=voll#oben', ['Presse: true', 'Fotos: true', 'Foto vom Team: true']],
    ])('on its page: %s', async (address, marks) => {
      expect(listMarks((await showTree(address, PAPERS)).element)).toEqual(marks)
    })

    it('not on a page below its own one, because that is another page', async () => {
      const tree = await showTree('/papiere/satzung/2019', PAPERS)
      expect(listMarks(tree.element)).toEqual([])
    })

    it('not for a section of the page, because a page has several of them', async () => {
      const tree = await showTree(
        '/papiere#logo',
        '<DbfTree><DbfTreeLink to="/papiere#logo">Logo</DbfTreeLink></DbfTree>',
      )
      expect(listMarks(tree.element)).toEqual([])
    })

    it('if its address names most exactly what the page shows', async () => {
      const tree = await showTree(
        '/papiere?datei=logo',
        `<DbfTree>
          <DbfTreeLink to="/papiere">Alle Papiere</DbfTreeLink>
          <DbfTreeLink to="/papiere?datei=satzung">Satzung</DbfTreeLink>
          <DbfTreeLink to="/papiere?datei=logo">Logo</DbfTreeLink>
        </DbfTree>`,
      )
      expect(listMarks(tree.element)).toEqual(['Logo: true'])
    })

    it('alone, although others lead to the same page', async () => {
      const tree = await showTree(
        '/logo',
        `<DbfTree>
          <DbfTreeLink to="/logo">Logo</DbfTreeLink>
          <DbfTreeLink to="/logo">Unser Zeichen</DbfTreeLink>
        </DbfTree>`,
      )
      expect(listMarks(tree.element)).toEqual(['Logo: true'])
    })

    it.each([
      ['current', ['Presse: true', 'Logo: true']],
      [':current="true"', ['Presse: true', 'Logo: true']],
      [':current="false"', ['Verein: true', 'Satzung: true']],
      [':current="undefined"', ['Verein: true', 'Satzung: true']],
    ])('if the app says so, wherever people are: %s', async (attribute, marks) => {
      const { container, start } = await openServerPage(
        `<DbfTree>
          <DbfTreeBranch title="Verein">
            <DbfTreeLink to="/satzung">Satzung</DbfTreeLink>
          </DbfTreeBranch>
          <DbfTreeBranch title="Presse">
            <DbfTreeLink to="/logo" ${attribute}>Logo</DbfTreeLink>
          </DbfTreeBranch>
        </DbfTree>`,
        {},
        [await openRouter('/satzung')],
      )
      expect(listMarks(container)).toEqual(marks)
      start()
      await flushPromises()
      expect(listMarks(container)).toEqual(marks)
    })

    it('never if the app denies it, not even for the link of the router', async () => {
      const tree = await showTree(
        '/logo',
        '<DbfTree><DbfTreeLink to="/logo" :current="false">Logo</DbfTreeLink></DbfTree>',
      )
      expect(listMarks(tree.element)).toEqual([])
    })

    it('as soon as the router has opened its page', async () => {
      const router = await openRouter('/papiere/logo')
      const tree = mountExample(PAPERS, {}, [router])
      await flushPromises()
      expect(listMarks(tree.element)).toEqual(['Presse: true', 'Logo: true'])
      await router.push('/papiere/protokoll-2025')
      await flushPromises()
      expect(listMarks(tree.element)).toEqual([
        'Verein: true',
        'Protokolle: true',
        'Protokoll 2025: true',
      ])
    })

    it('also inside components of the app', async () => {
      const Folder = defineComponent({
        props: { name: { type: String, required: true } },
        template: `
          <DbfTreeBranch :title="name">
            <DbfTreeLink :to="'/' + name">Alles aus {{ name }}</DbfTreeLink>
          </DbfTreeBranch>`,
      })
      const tree = await showTree(
        '/presse',
        `<DbfTree>
          <component :is="Folder" v-for="name in ['verein', 'presse']" :key="name" :name />
        </DbfTree>`,
        { Folder },
      )
      expect(listMarks(tree.element)).toEqual(['presse: true', 'Alles aus presse: true'])
    })
  })
})
