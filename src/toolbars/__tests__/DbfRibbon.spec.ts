/**
 * Checks ribbons: their HTML, as the manual prescribes it, how people open a tab, and how they get from the buttons into
 * the text and back.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { standInForPopovers } from '../../__tests__/popovers.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Tabs of the sample in the manual.
 */
const SAMPLE_TABS = `
  <DbfRibbonTab id="start" label="Start">
    <DbfToolbarGroup label="Schrift">
      <DbfToggleButton v-model="isBold" hide-check-mark>
        Fett
      </DbfToggleButton>
      <DbfToggleButton v-model="isItalic" hide-check-mark>
        Kursiv
      </DbfToggleButton>
    </DbfToolbarGroup>
  </DbfRibbonTab>
  <DbfRibbonTab id="einfuegen" label="Einfügen">
    <DbfToolbarGroup label="Medien">
      <DbfToolbarButton @click="addPicture">
        Bild
        <span class="visually-hidden">einfügen</span>
      </DbfToolbarButton>
      <DbfToolbarButton @click="addVideo">
        Video
        <span class="visually-hidden">einfügen</span>
      </DbfToolbarButton>
    </DbfToolbarGroup>
  </DbfRibbonTab>`

/**
 * Creates the state of the app in the manual.
 *
 * @returns The open tab, what has changed last, how the text looks, and what the buttons do.
 */
function createState() {
  return {
    openTab: ref<string>(),
    lastChange: ref(''),
    isBold: ref(false),
    isItalic: ref(false),
    addPicture: vi.fn(),
    addVideo: vi.fn(),
  }
}

/**
 * Ribbon with three tabs above a text.
 *
 * @param text - The text.
 * @returns The template.
 */
function writeRibbon(text = '<textarea id="rezept"></textarea>'): string {
  return `
    <p><a id="before" href="/davor">Davor</a></p>
    <div id="frame">
      <DbfRibbon v-model="openTab" v-model:status="lastChange" label="Rezept bearbeiten" content-id="rezept">
        <DbfRibbonTab id="start" label="Start">
          <DbfToolbarGroup label="Verlauf">
            <DbfToolbarButton id="undo">Rückgängig</DbfToolbarButton>
            <DbfToolbarButton id="redo" disabled-reason="Es gibt nichts zu wiederholen.">Wiederholen</DbfToolbarButton>
          </DbfToolbarGroup>
        </DbfRibbonTab>
        <DbfRibbonTab id="einfuegen" label="Einfügen">
          <DbfToolbarGroup label="Medien">
            <DbfToolbarButton id="picture">Bild</DbfToolbarButton>
          </DbfToolbarGroup>
        </DbfRibbonTab>
        <DbfRibbonTab id="ansicht" label="Ansicht">
          <DbfToolbarGroup label="Text">
            <DbfToolbarButton>Größer</DbfToolbarButton>
          </DbfToolbarGroup>
        </DbfRibbonTab>
      </DbfRibbon>
      ${text}
    </div>`
}

/**
 * Finds an element on the page.
 *
 * @param selector - Selector of the element.
 * @returns The element.
 */
function find(selector: string): HTMLElement {
  return document.querySelector<HTMLElement>(selector)!
}

/**
 * Finds the tab with a name.
 *
 * @param name - Its name.
 * @returns The tab.
 */
function findTab(name: string): HTMLElement {
  return find(`[data-words="${name}"]`)
}

/**
 * Presses a key where the focus is.
 *
 * @param key - Name of the key.
 * @param options - Other keys that are held, and whether this one is held already.
 * @returns Whether the browser still does itself what the key is for.
 */
async function press(key: string, options: KeyboardEventInit = {}): Promise<boolean> {
  const isFree = document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }),
  )
  await flushPromises()
  return isFree
}

/**
 * Reads which tab is open. It is the only one at which the Tab key stops, and its toolbar the only one that people
 * reach.
 *
 * @param example - Example with a ribbon.
 * @returns The name of the tab.
 */
function readOpenTab(example: VueWrapper): string {
  const [name, ...others] = example.findAll('[role="tab"][aria-selected="true"]')
  const tabStops = example.findAll('[role="tab"]:not([tabindex="-1"])')
  const toolbars = example.findAll('[role="tabpanel"]:not([inert])')
  expect(others).toEqual([])
  expect(tabStops.map((tab) => tab.element)).toEqual([name!.element])
  expect(toolbars.map((toolbar) => toolbar.attributes('aria-labelledby'))).toEqual([
    name!.attributes('id'),
  ])
  return name!.text()
}

describe('DbfRibbon', () => {
  standInForPopovers()

  describe('its HTML', () => {
    it('begins with a link to the text and shows the toolbar of its first tab', () => {
      expect(
        renderExample(
          `<DbfRibbon v-model="openTab" v-model:status="lastChange" label="Rezept bearbeiten" content-id="rezept">${SAMPLE_TABS}</DbfRibbon>`,
          createState(),
        ),
      ).toBe(
        canonicalize(`
          <div class="ribbon">
            <a class="toolbar-skip" href="#rezept">Zum Text springen</a>
            <div class="ribbon-tabs" role="tablist" aria-label="Rezept bearbeiten">
              <button type="button" class="ribbon-tab" role="tab" id="tab-start" aria-controls="toolbar-start" aria-selected="true" data-words="Start">Start</button>
              <button type="button" class="ribbon-tab" role="tab" id="tab-einfuegen" aria-controls="toolbar-einfuegen" aria-selected="false" tabindex="-1" data-words="Einfügen">Einfügen</button>
            </div>
            <div class="toolbar" role="tabpanel" id="toolbar-start" aria-labelledby="tab-start">
              <fieldset class="toolbar-group">
                <legend class="toolbar-group-label">Schrift</legend>
                <label class="toggle-button toggle-button-without-check-mark"><input class="toggle-button-control" type="checkbox"> Fett</label>
                <label class="toggle-button toggle-button-without-check-mark"><input class="toggle-button-control" type="checkbox"> Kursiv</label>
              </fieldset>
            </div>
            <div class="toolbar" role="tabpanel" id="toolbar-einfuegen" aria-labelledby="tab-einfuegen" inert="">
              <fieldset class="toolbar-group">
                <legend class="toolbar-group-label">Medien</legend>
                <button type="button" class="button-secondary">
                  <span>
                    Bild
                    <span class="visually-hidden">einfügen</span>
                  </span>
                </button>
                <button type="button" class="button-secondary">
                  <span>
                    Video
                    <span class="visually-hidden">einfügen</span>
                  </span>
                </button>
              </fieldset>
            </div>
            <p class="visually-hidden" role="status"></p>
          </div>`),
      )
    })

    it('uses the id of the app for each toolbar, and its words for the link', () => {
      const example = mountExample(
        `<DbfRibbon label="Rezept" content-id="rezept" skip-label="Zum Rezept springen">${SAMPLE_TABS}</DbfRibbon>`,
        createState(),
      )
      expect(
        example.findAll('[role="tabpanel"]').map((toolbar) => toolbar.attributes('id')),
      ).toEqual(['start', 'einfuegen'])
      expect(example.get('.ribbon > a:first-child').text()).toBe('Zum Rezept springen')
    })

    it('gives all toolbars the same look and the same labels', () => {
      const example = mountExample(
        `<DbfRibbon label="Rezept" content-id="rezept" look="in-blocks" labels="symbols">
          <DbfRibbonTab id="start" label="Start"><DbfToolbarGroup label="Schrift">
            <DbfToggleButton icon="bold">Fett</DbfToggleButton>
          </DbfToolbarGroup></DbfRibbonTab>
          <DbfRibbonTab id="einfuegen" label="Einfügen"><DbfToolbarGroup label="Text">
            <DbfToolbarButton icon="link">Verlinken</DbfToolbarButton>
          </DbfToolbarGroup></DbfRibbonTab>
        </DbfRibbon>`,
      )
      expect(example.findAll('.toolbar.toolbar-in-blocks')).toHaveLength(2)
      expect(example.findAll('.toolbar .visually-hidden').map((word) => word.text())).toEqual([
        'Fett',
        'Verlinken',
      ])
    })

    it('shows the legend of a segmented button like the name of a group', () => {
      const example = mountExample(
        `<DbfRibbon label="Rezept" content-id="rezept">
          <DbfRibbonTab id="start" label="Start"><DbfToolbarGroup label="Text"><DbfToolbarButton>Größer</DbfToolbarButton></DbfToolbarGroup></DbfRibbonTab>
          <DbfRibbonTab id="ansicht" label="Ansicht">
            <DbfSegmentedButton model-value="text" legend="Anzeigen">
              <DbfSegment value="text">Nur Text</DbfSegment>
              <DbfSegment value="all">Alles</DbfSegment>
            </DbfSegmentedButton>
          </DbfRibbonTab>
        </DbfRibbon>`,
      )
      expect(example.get('#ansicht legend').attributes('class')).toBe('toolbar-group-label')
    })

    it('warns about a group without a name', () => {
      mountExample(
        `<DbfRibbon label="Rezept" content-id="rezept">
          <DbfRibbonTab id="start" label="Start"><DbfToolbarGroup><DbfToolbarButton>Größer</DbfToolbarButton></DbfToolbarGroup></DbfRibbonTab>
          <DbfRibbonTab id="ansicht" label="Ansicht" />
        </DbfRibbon>`,
      )
      expectWarning('A group of buttons in a ribbon needs a `label`.')
    })

    it.each([1, 5])('warns if it has %i tabs', (count) => {
      mountExample(
        `<DbfRibbon label="Rezept" content-id="rezept">
          <DbfRibbonTab v-for="tab in ${count}" :id="'tab-' + tab" :key="tab" :label="'Tab ' + tab" />
        </DbfRibbon>`,
      )
      expectWarning('A ribbon has two to four tabs.')
    })

    it('warns if two tabs have the same id', () => {
      mountExample(
        `<DbfRibbon label="Rezept" content-id="rezept">
          <DbfRibbonTab id="start" label="Start" /><DbfRibbonTab id="start" label="Ansicht" />
        </DbfRibbon>`,
      )
      expectWarning('Every tab of a ribbon needs an `id` of its own.')
    })

    it('needs a ribbon around each tab', () => {
      expect(() => mountExample('<DbfRibbonTab id="start" label="Start" />')).toThrow(
        'A `DbfRibbonTab` stands in a `DbfRibbon`, which shows its name.',
      )
    })
  })

  describe('its tabs', () => {
    it('open with a click, which tells the app', async () => {
      const state = createState()
      const example = mountExample(writeRibbon(), state)
      findTab('Einfügen').click()
      await flushPromises()
      expect(readOpenTab(example)).toBe('Einfügen')
      expect(state.openTab.value).toBe('einfuegen')
    })

    it('open when the app wants it, and only one that there is', async () => {
      const state = createState()
      const example = mountExample(writeRibbon(), state)
      state.openTab.value = 'ansicht'
      await flushPromises()
      expect(readOpenTab(example)).toBe('Ansicht')
      state.openTab.value = 'hilfe'
      await flushPromises()
      expect(readOpenTab(example)).toBe('Start')
    })

    it.each([
      ['ArrowRight', ['Einfügen', 'Ansicht', 'Start']],
      ['ArrowLeft', ['Ansicht', 'Einfügen', 'Start']],
      ['End', ['Ansicht', 'Ansicht']],
      ['Home', ['Start']],
    ])('open at once with the key %s, and take the focus along', async (key, names) => {
      const example = mountExample(writeRibbon(), createState())
      findTab('Start').focus()
      for (const name of names) {
        expect(await press(key)).toBe(false)
        expect(readOpenTab(example)).toBe(name)
        expect(document.activeElement).toBe(findTab(name))
      }
    })

    it('open once however long people hold a key, because the ribbon would flicker', async () => {
      const example = mountExample(writeRibbon(), createState())
      findTab('Start').focus()
      await press('ArrowRight')
      expect(await press('ArrowRight', { repeat: true })).toBe(false)
      expect(readOpenTab(example)).toBe('Einfügen')
    })

    it('leave keys with a modifier to the browser', async () => {
      const example = mountExample(writeRibbon(), createState())
      findTab('Start').focus()
      expect(await press('ArrowRight', { altKey: true })).toBe(true)
      expect(readOpenTab(example)).toBe('Start')
    })

    it('take the focus from the toolbar that closes, so that it is not lost', async () => {
      const state = createState()
      mountExample(writeRibbon(), state)
      find('#undo').focus()
      state.openTab.value = 'einfuegen'
      await flushPromises()
      expect(document.activeElement).toBe(findTab('Einfügen'))
    })

    it('leave the focus in the text', async () => {
      const state = createState()
      const example = mountExample(writeRibbon(), state)
      find('#rezept').focus()
      findTab('Einfügen').click()
      await flushPromises()
      expect(readOpenTab(example)).toBe('Einfügen')
      expect(document.activeElement).toBe(find('#rezept'))
    })
  })

  describe('what screen readers hear', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    })

    it('is said by one line for all toolbars', async () => {
      const state = createState()
      const example = mountExample(writeRibbon(), state)
      const line = example.get('.ribbon > [role="status"]:last-child')
      expect(example.findAll('[role="status"]')).toHaveLength(1)
      state.lastChange.value = '„Fett“ ist wieder ausgeschaltet.'
      await flushPromises()
      vi.advanceTimersByTime(150)
      await flushPromises()
      expect(line.text()).toBe('„Fett“ ist wieder ausgeschaltet.')
      expect(state.lastChange.value).toBe('')
      find('#redo').click()
      vi.advanceTimersByTime(150)
      await flushPromises()
      expect(line.text()).toBe('Es gibt nichts zu wiederholen.')
    })
  })

  describe('the ways between the ribbon and the text', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    })

    it('lead with the link into the text, without a place in the history', async () => {
      mountExample(writeRibbon(), createState())
      const click = new MouseEvent('click', { bubbles: true, cancelable: true })
      find('.toolbar-skip').dispatchEvent(click)
      expect(click.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(find('#rezept'))
    })

    it.each([
      ['Escape', {}],
      ['F10', { altKey: true }],
    ])('lead with %s from everywhere in the ribbon into the text', async (key, options) => {
      mountExample(writeRibbon(), createState())
      for (const place of [findTab('Start'), find('#undo'), find('.toolbar-skip')]) {
        place.focus()
        expect(await press(key, options)).toBe(false)
        expect(document.activeElement).toBe(find('#rezept'))
      }
    })

    it('lead with Alt+F10 from everywhere else to the open tab', async () => {
      const state = createState()
      mountExample(writeRibbon(), { ...state, openTab: ref('einfuegen') })
      for (const place of [find('#rezept'), find('#before')]) {
        place.focus()
        const setFocus = vi.spyOn(findTab('Einfügen'), 'focus')
        expect(await press('F10', { altKey: true })).toBe(false)
        expect(document.activeElement).toBe(findTab('Einfügen'))
        expect(setFocus).toHaveBeenCalledWith({ focusVisible: true })
      }
      findTab('Einfügen').blur()
      await press('F10', { altKey: true })
      expect(document.activeElement).toBe(findTab('Einfügen'))
    })

    it('lead there once, however long people hold the keys', async () => {
      mountExample(writeRibbon(), createState())
      find('#rezept').focus()
      await press('F10', { altKey: true })
      expect(await press('F10', { altKey: true, repeat: true })).toBe(false)
      expect(document.activeElement).toBe(findTab('Start'))
    })

    it.each([
      ['Escape', {}],
      ['F10', {}],
      ['F10', { altKey: true, shiftKey: true }],
      ['F10', { altKey: true, ctrlKey: true }],
      ['F10', { altKey: true, metaKey: true }],
      ['ArrowDown', { altKey: true }],
    ])('leave %s with %o in the text to the browser', async (key, options) => {
      mountExample(writeRibbon(), createState())
      find('#rezept').focus()
      expect(await press(key, options)).toBe(true)
      expect(document.activeElement).toBe(find('#rezept'))
    })

    it('leave keys alone that another script has answered', async () => {
      mountExample(writeRibbon(), createState())
      find('#rezept').focus()
      find('#rezept').addEventListener('keydown', (event) => event.preventDefault())
      await press('F10', { altKey: true })
      expect(document.activeElement).toBe(find('#rezept'))
    })

    it('lead back to what had the focus in the text, and to the text if that is gone', async () => {
      mountExample(
        writeRibbon(
          '<section id="rezept" tabindex="-1"><p>Rühr den <a id="dough" href="/teig">Teig</a>.</p></section>',
        ),
        createState(),
      )
      find('#dough').focus()
      await press('F10', { altKey: true })
      await press('Escape')
      expect(document.activeElement).toBe(find('#dough'))
      await press('F10', { altKey: true })
      find('#dough').remove()
      await press('Escape')
      expect(document.activeElement).toBe(find('#rezept'))
    })

    it('lead to the part of the text to which a button has led meanwhile, and only once', async () => {
      mountExample(
        writeRibbon(
          '<section id="rezept" tabindex="-1"><a id="dough" href="/teig">Teig</a><p id="comment">Kommentar</p></section>',
        ),
        createState(),
      )
      find('#dough').focus()
      await press('F10', { altKey: true })
      find('#comment').tabIndex = -1
      find('#comment').setAttribute('aria-current', 'true')
      await press('Escape')
      expect(document.activeElement).toBe(find('#comment'))
      find('#dough').focus()
      await press('F10', { altKey: true })
      await press('Escape')
      expect(document.activeElement).toBe(find('#dough'))
    })

    it('scroll everything around the ribbon back, also if the page glides meanwhile', async () => {
      mountExample(writeRibbon(), createState())
      const scrollBack = vi.spyOn(find('#frame'), 'scrollTo')
      find('#frame').scrollTop = 300
      find('#rezept').focus()
      await press('F10', { altKey: true })
      find('#frame').scrollTop = 0
      await press('Escape')
      const place = { left: 0, top: 300, behavior: 'instant' }
      expect(scrollBack.mock.calls).toEqual([[place]])
      vi.advanceTimersByTime(50)
      expect(scrollBack.mock.calls).toEqual([[place], [place]])
    })

    it('do not scroll any more once people have left the text again', async () => {
      mountExample(writeRibbon(), createState())
      find('#undo').focus()
      await press('Escape')
      await press('F10', { altKey: true })
      const scroll = vi.spyOn(Element.prototype, 'scrollTo')
      vi.advanceTimersByTime(50)
      expect(scroll).not.toHaveBeenCalled()
    })

    it('leave the page as it is as long as the text is missing', async () => {
      mountExample(writeRibbon(''), createState())
      findTab('Start').focus()
      await press('Escape')
      expect(document.activeElement).toBe(findTab('Start'))
      find('#before').focus()
      await press('F10', { altKey: true })
      expect(document.activeElement).toBe(findTab('Start'))
    })

    it('are gone together with the ribbon', async () => {
      const example = mountExample(writeRibbon(), createState())
      example.unmount()
      expect(await press('F10', { altKey: true })).toBe(true)
    })
  })

  describe('the place in the text', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    })

    /**
     * Text with several paragraphs, of which people read the second one.
     *
     * @returns The paragraphs, and the function with which the browser brings the second one into view.
     */
    function openLongText() {
      mountExample(
        writeRibbon(
          '<section id="rezept" tabindex="-1"><p>Eins</p><p id="read">Zwei</p></section>',
        ),
        createState(),
      )
      vi.spyOn(document, 'elementFromPoint').mockReturnValue(find('#read'))
      const place = vi.spyOn(find('#read'), 'getBoundingClientRect')
      place.mockReturnValue(new DOMRect(0, 300, 400, 100))
      return { place, reveal: vi.spyOn(find('#read'), 'scrollIntoView') }
    }

    it('stays where it was if nothing has changed', async () => {
      const { reveal } = openLongText()
      await press('F10', { altKey: true })
      await press('Escape')
      vi.advanceTimersByTime(50)
      expect(document.activeElement).toBe(find('#rezept'))
      expect(reveal).not.toHaveBeenCalled()
    })

    it('comes into view if the text has grown or the page is larger now', async () => {
      const { place, reveal } = openLongText()
      await press('F10', { altKey: true })
      place.mockReturnValue(new DOMRect(0, 2000, 400, 100))
      await press('Escape')
      vi.advanceTimersByTime(50)
      expect(reveal).toHaveBeenCalledWith({
        block: 'nearest',
        inline: 'nearest',
        behavior: 'instant',
      })
    })

    it('is the beginning of the text for everyone who has not been there', async () => {
      const { reveal } = openLongText()
      const showText = vi.spyOn(find('#rezept'), 'scrollIntoView')
      findTab('Start').focus()
      await press('Escape')
      vi.advanceTimersByTime(50)
      expect(showText).toHaveBeenCalledOnce()
      expect(reveal).not.toHaveBeenCalled()
    })
  })
})
