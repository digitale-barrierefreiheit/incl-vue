/**
 * Checks which branches of a tree are open when a page loads, and what opens and closes them later.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { createMemoryHistory, createRouter, type RouteComponent } from 'vue-router'
import { mountExample } from '../../__tests__/examples.ts'
import { listMarks } from '../../__tests__/page-links.ts'
import { openRouter } from '../../__tests__/routers.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { listOpenBranches, PAPERS } from './trees.ts'

/**
 * Component of an app that shows a folder with everything in it, also with other folders.
 */
const Folder = defineComponent({
  name: 'PaperFolder',
  props: { name: { type: String, required: true }, folders: { type: Object, required: true } },
  template: `
    <DbfTreeBranch :title="name">
      <DbfTreeLink :to="'/' + name">Alles aus {{ name }}</DbfTreeLink>
      <PaperFolder v-for="(inner, title) in folders" :key="title" :name="title" :folders="inner" />
    </DbfTreeBranch>`,
})

/**
 * Tree whose branches stand in components of the app.
 */
const FOLDERS = `
  <DbfTree>
    <component
      :is="Folder"
      v-for="(folders, name) in { verein: {}, presse: { fotos: {} } }"
      :key="name"
      :name
      :folders
    />
  </DbfTree>`

/**
 * Tree with one branch for each folder.
 */
const LISTED_FOLDERS = `
  <DbfTree>
    <DbfTreeBranch v-for="folder in folders" :key="folder" :title="folder">
      <DbfTreeLink :to="'/' + folder">Alles aus {{ folder }}</DbfTreeLink>
    </DbfTreeBranch>
  </DbfTree>`

/**
 * Writes a tree whose second branch has a model.
 *
 * @param model - Attribute with the model.
 * @returns The template.
 */
function writeTree(model: string): string {
  return `
    <DbfTree>
      <DbfTreeBranch title="Verein">
        <DbfTreeLink to="/satzung">Satzung</DbfTreeLink>
      </DbfTreeBranch>
      <DbfTreeBranch title="Presse" ${model}>
        <DbfTreeLink to="/logo">Logo</DbfTreeLink>
      </DbfTreeBranch>
    </DbfTree>`
}

/**
 * Clicks on the title of a branch and waits until the browser has told that the branch has opened or closed.
 *
 * @param tree - Mounted tree.
 * @param words - Title of the branch.
 */
async function clickTitle(tree: VueWrapper, words: string): Promise<void> {
  const title = tree.findAll('summary').find(({ element }) => element.textContent === words)!
  const branch = title.element.parentElement!
  const hasToggled = new Promise((resolve) =>
    branch.addEventListener('toggle', resolve, { once: true }),
  )
  title.element.click()
  await hasToggled
  await nextTick()
}

describe('DbfTreeBranch', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  describe('when the page loads', () => {
    it.each([
      ['/papiere/logo', ['Presse']],
      ['/papiere/team', ['Presse', 'Fotos']],
      ['/papiere', []],
      ['/impressum', ['Verein']],
    ])(
      'is open around the current entry, and without one if it is the first branch: %s',
      async (address, titles) => {
        const router = await openRouter(address)
        const { container, start } = await openServerPage(PAPERS, {}, [router])
        expect(listOpenBranches(container)).toEqual(titles)
        start()
        await flushPromises()
        expect(listOpenBranches(container)).toEqual(titles)
      },
    )

    it.each([
      ['/papiere/team', ['Presse', 'Fotos']],
      ['/impressum', ['Verein']],
    ])(
      'is open in the same way without a server and without a router: %s',
      async (address, titles) => {
        window.history.replaceState(null, '', address)
        const tree = mountExample(PAPERS)
        await flushPromises()
        expect(listOpenBranches(tree.element)).toEqual(titles)
      },
    )

    it.each([
      ['/papiere/team', ['Presse', 'Fotos']],
      ['/impressum', ['Verein']],
    ])('waits for a router that is still opening its first page: %s', async (address, titles) => {
      let deliverPage: (page: RouteComponent) => void = () => undefined
      const history = createMemoryHistory()
      history.replace(address)
      const component = () =>
        new Promise<RouteComponent>((resolve) => {
          deliverPage = resolve
        })
      const router = createRouter({ history, routes: [{ path: '/:page(.*)', component }] })
      const tree = mountExample(PAPERS, {}, [router])
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual([])
      deliverPage({ render: () => null })
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(titles)
    })

    it('stays open as the server has sent it, although the app finds the current entry only now', async () => {
      window.history.replaceState(null, '', '/papiere/logo')
      const { container, start } = await openServerPage(PAPERS)
      expect(listOpenBranches(container)).toEqual(['Verein'])
      start()
      await flushPromises()
      expect(listOpenBranches(container)).toEqual(['Verein', 'Presse'])
    })

    it('does not close for a moment while the scripts take over the page', async () => {
      const router = await openRouter('/impressum')
      const { container, start } = await openServerPage(PAPERS, {}, [router])
      const openings: MutationRecord[] = []
      const observer = new MutationObserver((changes) =>
        openings.push(...changes.filter(({ oldValue }) => oldValue === null)),
      )
      observer.observe(container, {
        attributeFilter: ['open'],
        attributeOldValue: true,
        subtree: true,
      })
      start()
      await flushPromises()
      expect(listOpenBranches(container)).toEqual(['Verein'])
      expect(openings).toHaveLength(0)
    })

    it('stays as someone has left it before the scripts of the page have arrived', async () => {
      const router = await openRouter('/papiere/logo')
      const { container, start } = await openServerPage(PAPERS, {}, [router])
      const [club, , press] = container.querySelectorAll('details')
      club!.open = true
      press!.open = false
      start()
      await flushPromises()
      expect(listOpenBranches(container)).toEqual(['Verein'])
    })

    it.each([
      ['/fotos', ['presse', 'fotos']],
      ['/impressum', ['verein']],
    ])('may stand in a component of the app: %s', async (address, titles) => {
      const tree = mountExample(FOLDERS, { Folder }, [await openRouter(address)])
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(titles)
    })

    it('opens around a component of the app only when the scripts have arrived', async () => {
      const router = await openRouter('/fotos')
      const { container, start } = await openServerPage(FOLDERS, { Folder }, [router])
      expect(listOpenBranches(container)).toEqual(['verein', 'fotos'])
      start()
      await flushPromises()
      expect(listOpenBranches(container)).toEqual(['verein', 'presse', 'fotos'])
    })

    it('comes open from the server if it is the first one, also in a component of the app', async () => {
      const router = await openRouter('/impressum')
      const { container } = await openServerPage(FOLDERS, { Folder }, [router])
      expect(listOpenBranches(container)).toEqual(['verein'])
    })

    it.each([
      ['/presse', ['presse']],
      ['/impressum', ['verein']],
    ])(
      'may come later than its tree, with what the app has loaded: %s',
      async (address, titles) => {
        const folders = ref<string[]>([])
        const tree = mountExample(LISTED_FOLDERS, { folders }, [await openRouter(address)])
        await flushPromises()
        folders.value = ['verein', 'presse']
        await flushPromises()
        expect(listOpenBranches(tree.element)).toEqual(titles)
        folders.value = ['archiv', 'verein', 'presse']
        await flushPromises()
        expect(listOpenBranches(tree.element)).toEqual(titles)
      },
    )

    it.each([
      ['/logo', ':open="false"', []],
      ['/satzung', 'open', ['Verein', 'Presse']],
    ])(
      'is open or closed as the app says, if it does: %s with %s',
      async (address, open, titles) => {
        const tree = mountExample(writeTree(open), {}, [await openRouter(address)])
        await flushPromises()
        expect(listOpenBranches(tree.element)).toEqual(titles)
      },
    )

    it.each([
      ['/logo', true],
      ['/satzung', false],
    ])('tells a model that knows nothing yet what it is: %s', async (address, isOpen) => {
      const open = ref<boolean>()
      const router = await openRouter(address)
      mountExample(writeTree('v-model:open="open"'), { open }, [router])
      await flushPromises()
      expect(open.value).toBe(isOpen)
    })
  })

  describe('later', () => {
    it('opens when its page opens, and closes no other branch', async () => {
      const router = await openRouter('/impressum')
      const tree = mountExample(PAPERS, {}, [router])
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(['Verein'])
      await router.push('/papiere/team')
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(['Verein', 'Presse', 'Fotos'])
      await router.push('/kontakt')
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(['Verein', 'Presse', 'Fotos'])
    })

    it('does not open as the first one when the current entry leaves the tree', async () => {
      const router = await openRouter('/papiere/team')
      const tree = mountExample(PAPERS, {}, [router])
      await flushPromises()
      await router.push('/kontakt')
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(['Presse', 'Fotos'])
    })

    it('opens and closes with a click on its title, and no other one with it', async () => {
      const tree = mountExample(PAPERS, {}, [await openRouter('/papiere/logo')])
      await flushPromises()
      await clickTitle(tree, 'Verein')
      expect(listOpenBranches(tree.element)).toEqual(['Verein', 'Presse'])
      await clickTitle(tree, 'Presse')
      expect(listOpenBranches(tree.element)).toEqual(['Verein'])
      expect(listMarks(tree.element)).toEqual(['Presse: true', 'Logo: true'])
    })

    it('opens or closes once while people hold the Enter key', () => {
      const tree = mountExample(PAPERS)
      const press = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
      tree.get('summary').element.dispatchEvent(press)
      expect(press.defaultPrevented).toBe(true)
    })

    it('leaves it to the app whether it is open, as soon as the app has a model for it', async () => {
      const open = ref(false)
      const router = await openRouter('/satzung')
      const tree = mountExample(writeTree('v-model:open="open"'), { open }, [router])
      await flushPromises()
      await router.push('/logo')
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(['Verein'])
      open.value = true
      await nextTick()
      expect(listOpenBranches(tree.element)).toEqual(['Verein', 'Presse'])
    })

    it('tells its model when the browser opens it, as for a search in the page', async () => {
      const open = ref(false)
      const tree = mountExample(writeTree('v-model:open="open"'), { open })
      const branch = tree.findAll('details')[1]!.element
      const hasToggled = new Promise((resolve) =>
        branch.addEventListener('toggle', resolve, { once: true }),
      )
      branch.open = true
      await hasToggled
      expect(open.value).toBe(true)
    })
  })

  describe('with an id', () => {
    /**
     * Tree with a branch inside another one to which links may lead.
     */
    const LINKED_BRANCH = `
      <DbfTree>
        <DbfTreeBranch title="Verein" />
        <DbfTreeBranch title="Presse" id="presse">
          <DbfTreeBranch title="Fotos" id="fotos" />
          <DbfTreeBranch title="Logos" id="logos" />
        </DbfTreeBranch>
      </DbfTree>`

    it('puts it on its list, because only then the browser opens the branch for a link', () => {
      const tree = mountExample(LINKED_BRANCH)
      expect(tree.get('#presse').classes()).toEqual(['tree-list'])
      expect(tree.find('details[id]').exists()).toBe(false)
    })

    it.each([
      ['#presse', ['Verein', 'Presse']],
      ['#fotos', ['Verein', 'Presse', 'Fotos']],
      ['#verein', ['Verein']],
    ])('opens with those around it if the address leads to its list: %s', async (hash, titles) => {
      const tree = mountExample(LINKED_BRANCH, {}, [await openRouter(`/dateien${hash}`)])
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(titles)
    })

    it('opens when a link leads to its list, although the app has closed it with a model', async () => {
      const open = ref(false)
      const router = await openRouter('/dateien')
      const tree = mountExample(
        LINKED_BRANCH.replace('id="presse"', 'v-model:open="open"'),
        { open },
        [router],
      )
      await flushPromises()
      await router.push('#logos')
      await flushPromises()
      expect(listOpenBranches(tree.element)).toEqual(['Verein', 'Presse', 'Logos'])
      expect(open.value).toBe(true)
    })
  })
})
