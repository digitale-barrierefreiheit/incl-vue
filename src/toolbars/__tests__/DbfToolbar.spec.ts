/**
 * Checks toolbars: their HTML, as the manual prescribes it, what their buttons show, why some of them can do nothing for
 * now, and what screen readers hear.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { isPopoverOpen, standInForPopovers } from '../../__tests__/popovers.ts'
import { readTooltip } from '../../__tests__/tooltips.ts'

/**
 * Toolbar of a text editor.
 *
 * @param attributes - What the app writes on the toolbar.
 * @returns The template.
 */
function writeToolbar(attributes = ''): string {
  return `
    <DbfToolbar v-model:status="lastChange" label="Text gestalten" ${attributes}>
      <DbfToolbarGroup>
        <DbfToolbarButton icon="undo" direction="backward" @click="undo">Rückgängig</DbfToolbarButton>
        <DbfToolbarButton
          icon="redo"
          :disabled-reason="canRedo ? undefined : 'Es gibt nichts zu wiederholen.'"
          @click="redo">Wiederholen</DbfToolbarButton>
      </DbfToolbarGroup>
      <DbfToolbarGroup>
        <DbfToggleButton v-model="isHeading" icon="heading" hide-check-mark>Überschrift</DbfToggleButton>
        <DbfToggleButton
          v-model="isBold"
          icon="bold"
          hide-check-mark
          :disabled="isHeading"
          hint="Überschriften sind immer fett.">Fett</DbfToggleButton>
      </DbfToolbarGroup>
    </DbfToolbar>`
}

/**
 * Creates the state of the text editor.
 *
 * @returns How the text looks, and what the buttons do.
 */
function createState() {
  return {
    lastChange: ref(''),
    canRedo: ref(false),
    isHeading: ref(true),
    isBold: ref(true),
    undo: vi.fn(),
    redo: vi.fn(),
  }
}

describe('DbfToolbar', () => {
  standInForPopovers()

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  })

  /**
   * Finds a control of an example by its name.
   *
   * @param example - Example with a toolbar.
   * @param name - Name of the button or the toggle button.
   * @returns The button, or the input of the toggle button.
   */
  function findControl(example: VueWrapper, name: string): HTMLElement {
    const controls = example.findAll<HTMLElement>('button, label')
    const { element } = controls.find((control) => control.text() === name)!
    return element.querySelector('input') ?? element
  }

  /**
   * Finds the reason why a button can do nothing for now.
   *
   * @param example - Example with a toolbar.
   * @param reason - The sentence.
   * @returns The popover with the reason.
   */
  function findReason(example: VueWrapper, reason: string): HTMLElement {
    const reasons = example.findAll<HTMLElement>('.popover-reason')
    return reasons.find((popover) => popover.text() === reason)!.element
  }

  /**
   * Clicks on an element.
   *
   * @param element - Element on the page.
   * @param detail - How often the pointer has clicked, or 0 for a key.
   */
  function click(element: Element, detail = 1): void {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))
  }

  /**
   * Reads what the line for screen readers says after a moment.
   *
   * @param example - Example with a toolbar.
   * @returns The words.
   */
  async function readLine(example: VueWrapper): Promise<string> {
    await nextTick()
    vi.advanceTimersByTime(150)
    await nextTick()
    return example.get('.toolbar > [role="status"]').text()
  }

  describe('its HTML', () => {
    it('is a group with a name, with reasons behind gray buttons and an empty line at its end', () => {
      expect(renderExample(writeToolbar('labels="words"'), createState())).toBe(
        canonicalize(`
          <div class="toolbar" role="group" aria-label="Text gestalten">
            <div class="toolbar-group">
              <button type="button" class="button-secondary button-backward">Rückgängig</button>
              <button type="button" class="button-secondary" aria-disabled="true" aria-describedby="wiederholen-grund">Wiederholen</button>
              <div class="popover popover-reason" popover="" id="wiederholen-grund">Es gibt nichts zu wiederholen.</div>
            </div>
            <div class="toolbar-group">
              <label class="toggle-button toggle-button-without-check-mark">
                <input class="toggle-button-control" type="checkbox">
                Überschrift
              </label>
              <label class="toggle-button toggle-button-without-check-mark">
                <input class="toggle-button-control" type="checkbox" aria-disabled="true" aria-describedby="fett-grund">
                Fett
              </label>
              <div class="popover popover-reason" popover="" id="fett-grund">Überschriften sind immer fett.</div>
            </div>
            <p class="visually-hidden" role="status"></p>
          </div>`),
      )
    })

    it.each([
      ['separate', 'toolbar'],
      ['in-blocks', 'toolbar toolbar-in-blocks'],
      ['in-frame', 'toolbar toolbar-in-frame'],
    ])('looks %s', (look, classes) => {
      const example = mountExample(writeToolbar(`look="${look}"`), createState())
      expect(example.get('[role="group"]').attributes('class')).toBe(classes)
    })

    it('has no reason behind a button that is available', async () => {
      const state = { ...createState(), canRedo: ref(true), isHeading: ref(false) }
      const example = mountExample(writeToolbar(), state)
      expect(example.find('.popover-reason').exists()).toBe(false)
      expect(example.find('[aria-disabled], [aria-describedby]').exists()).toBe(false)
    })
  })

  describe('what its buttons show', () => {
    it('shows symbols before the words, and only „Weiter“ behind them', () => {
      const example = renderExample(
        `<DbfToolbar label="Nachricht">
          <DbfToolbarGroup>
            <DbfToolbarButton icon="search">Suchen</DbfToolbarButton>
            <DbfToolbarButton icon="forward">Nächste</DbfToolbarButton>
          </DbfToolbarGroup>
        </DbfToolbar>`,
      )
      expect(example).toContain(
        canonicalize(`
          <button type="button" class="button-secondary"><span class="icon icon-search" aria-hidden="true"></span>Suchen</button>
          <button type="button" class="button-secondary">Nächste<span class="icon icon-forward" aria-hidden="true"></span></button>`),
      )
    })

    it('shows symbols alone that people know from text editors, each with a tooltip', async () => {
      const example = renderExample(
        `<DbfToolbar label="Text gestalten" labels="symbols">
          <DbfToolbarGroup>
            <DbfToolbarButton icon="link">Verlinken</DbfToolbarButton>
          </DbfToolbarGroup>
          <DbfToolbarGroup>
            <DbfToggleButton icon="list">Liste</DbfToggleButton>
          </DbfToolbarGroup>
        </DbfToolbar>`,
      )
      expect(example).toContain(
        canonicalize(`
          <div class="toolbar-group">
            <button type="button" class="button-secondary button-icon-only">
              <span class="icon icon-link" aria-hidden="true"></span>
              <span class="visually-hidden">Verlinken</span>
            </button>
          </div>
          <div class="toolbar-group">
            <label class="toggle-button">
              <input class="toggle-button-control" type="checkbox">
              <span class="icon icon-list" aria-hidden="true"></span>
              <span class="visually-hidden">Liste</span>
            </label>
          </div>`),
      )
      const button = document.querySelector<HTMLElement>('.button-icon-only')!
      expect(readTooltip(button)).toBe('Verlinken')
    })

    it('keeps the word of a button among symbols whose symbol not everyone knows', () => {
      const example = mountExample(
        `<DbfToolbar label="Nachricht" labels="symbols">
          <DbfToolbarGroup>
            <DbfToolbarButton icon="delete">Löschen</DbfToolbarButton>
            <DbfToolbarButton>Antworten</DbfToolbarButton>
            <DbfToggleButton icon="captions">Untertitel</DbfToggleButton>
          </DbfToolbarGroup>
        </DbfToolbar>`,
      )
      expect(example.find('.toolbar-group .visually-hidden').exists()).toBe(false)
      expect(example.findAll('.toolbar-group .icon')).toHaveLength(2)
    })

    it('shows words alone if the app wants it', () => {
      const example = mountExample(writeToolbar('labels="words"'), createState())
      expect(example.find('.icon').exists()).toBe(false)
    })

    it('puts a label that is more than text into an element of its own', () => {
      const example = mountExample(
        `<DbfToolbar label="Text"><DbfToolbarGroup>
          <DbfToolbarButton>Bild <span class="visually-hidden">einfügen</span></DbfToolbarButton>
        </DbfToolbarGroup></DbfToolbar>`,
      )
      expect(example.get('button > span:only-child').text()).toBe('Bild einfügen')
    })
  })

  describe('a button that can do nothing for now', () => {
    it.each([
      ['Wiederholen', 'Es gibt nichts zu wiederholen.'],
      ['Fett', 'Überschriften sind immer fett.'],
    ])('says why once people press „%s“, and does nothing else', async (name, reason) => {
      const state = createState()
      const example = mountExample(writeToolbar(), state)
      const control = findControl(example, name)
      click(control)
      expect(isPopoverOpen(findReason(example, reason))).toBe(true)
      expect(await readLine(example)).toBe(reason)
      expect(state.redo).not.toHaveBeenCalled()
      expect(state.isBold.value).toBe(true)
    })

    it('says why each time that people press it', async () => {
      const example = mountExample(writeToolbar(), createState())
      const button = findControl(example, 'Wiederholen')
      for (let press = 0; press < 2; press++) {
        click(button, 0)
        await nextTick()
        expect(example.get('.toolbar > [role="status"]').text()).toBe('')
        expect(await readLine(example)).toBe('Es gibt nichts zu wiederholen.')
        expect(isPopoverOpen(findReason(example, 'Es gibt nichts zu wiederholen.'))).toBe(true)
      }
    })

    it.each([
      ['a click', () => click(document.body, 0)],
      ['a letter', () => document.body.dispatchEvent(new InputEvent('input', { bubbles: true }))],
      ['the focus', () => document.querySelector<HTMLElement>('#after')!.focus()],
    ])('says nothing any more after %s somewhere else', async (_way, goOn) => {
      const example = mountExample(
        `${writeToolbar()}<button id="after">Danach</button>`,
        createState(),
      )
      click(findControl(example, 'Wiederholen'), 0)
      expect(await readLine(example)).not.toBe('')
      goOn()
      expect(isPopoverOpen(findReason(example, 'Es gibt nichts zu wiederholen.'))).toBe(false)
      expect(await readLine(example)).toBe('')
    })

    it('answers again once it is available', async () => {
      const state = createState()
      const example = mountExample(writeToolbar(), state)
      state.canRedo.value = true
      state.isHeading.value = false
      await nextTick()
      click(findControl(example, 'Wiederholen'))
      click(findControl(example, 'Fett'))
      expect(state.redo).toHaveBeenCalledOnce()
      expect(state.isBold.value).toBe(false)
    })

    it('says why in the same way if it is a DbfButton', async () => {
      const save = vi.fn()
      const example = mountExample(
        `<DbfToolbar label="Entwurf"><DbfToolbarGroup>
          <DbfButton variant="secondary" disabled-reason="Alles ist gespeichert." @click="save">Speichern</DbfButton>
        </DbfToolbarGroup></DbfToolbar>`,
        { save },
      )
      const button = findControl(example, 'Speichern')
      const reason = findReason(example, 'Alles ist gespeichert.')
      expect(button.nextElementSibling).toBe(reason)
      expect(button.getAttribute('aria-describedby')).toBe(reason.id)
      click(button)
      expect(isPopoverOpen(reason)).toBe(true)
      expect(save).not.toHaveBeenCalled()
    })

    it('stands at the edge of the window with its reason if the button is out of view', () => {
      const example = mountExample(writeToolbar(), createState())
      const button = findControl(example, 'Wiederholen')
      const reason = findReason(example, 'Es gibt nichts zu wiederholen.')
      const place = vi.spyOn(button, 'getBoundingClientRect')
      place.mockReturnValue(new DOMRect(100, -200, 100, 44))
      click(button)
      expect(reason.style).toMatchObject({ insetBlock: '20px auto', insetInline: '20px auto' })
      place.mockReturnValue(new DOMRect(100, 200, 100, 44))
      click(button)
      expect(reason.style).toMatchObject({ insetBlock: '', insetInline: '' })
    })

    it('leaves the choices in a popover and in a dialog of the toolbar as they are elsewhere', () => {
      const example = mountExample(
        `<DbfToolbar label="Text" labels="words"><DbfToolbarGroup>
          <DbfPopover label="Ansicht">
            <DbfToggleButton icon="bold" disabled hint="Hier ist alles fett.">Fett</DbfToggleButton>
          </DbfPopover>
          <DbfDialog title="Bild einfügen" action-label="Bild einfügen">
            <DbfToggleButton icon="captions" disabled hint="Es gibt keine.">Untertitel</DbfToggleButton>
          </DbfDialog>
        </DbfToolbarGroup></DbfToolbar>`,
      )
      expect(example.find('.popover-reason').exists()).toBe(false)
      expect(example.findAll('input:disabled')).toHaveLength(2)
      expect(example.findAll('.icon')).toHaveLength(2)
    })
  })

  describe('what screen readers hear', () => {
    it('says what has changed, and empties the model, so that the same sentence is heard again', async () => {
      const state = createState()
      const example = mountExample(writeToolbar(), state)
      for (let change = 0; change < 2; change++) {
        state.lastChange.value = '„Fett“ ist wieder ausgeschaltet.'
        await nextTick()
        expect(state.lastChange.value).toBe('')
        expect(example.get('.toolbar > [role="status"]').text()).toBe('')
        expect(await readLine(example)).toBe('„Fett“ ist wieder ausgeschaltet.')
      }
      vi.advanceTimersByTime(5000)
      await nextTick()
      expect(example.get('.toolbar > [role="status"]').text()).toBe('')
    })

    it('says whether a toggle button is on if the focus stays in the text', async () => {
      const example = mountExample(`${writeToolbar()}<textarea></textarea>`, createState())
      const heading = findControl(example, 'Überschrift')
      click(heading)
      expect(await readLine(example)).toBe('')
      example.get('textarea').element.focus()
      click(heading)
      expect(await readLine(example)).toBe('„Überschrift“ ist eingeschaltet.')
      click(heading)
      expect(await readLine(example)).toBe('„Überschrift“ ist ausgeschaltet.')
    })
  })

  describe('people who write', () => {
    /**
     * Presses the pointer on an element.
     *
     * @param element - Element on the page.
     * @returns Whether the browser may move the focus there.
     */
    function press(element: Element): boolean {
      return element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    }

    it.each(['<textarea></textarea>', '<div contenteditable="true" tabindex="0"></div>'])(
      'stay in their text when they click in the toolbar: %s',
      (text) => {
        const example = mountExample(`<div>${writeToolbar()}${text}</div>`, createState())
        const toolbar = example.get('.toolbar').element
        expect(press(toolbar)).toBe(true)
        example.get<HTMLElement>(':scope > :last-child').element.focus()
        expect(press(toolbar)).toBe(false)
        expect(press(findControl(example, 'Überschrift'))).toBe(false)
        expect(press(document.body)).toBe(true)
      },
    )

    it('keep what they have marked on the page', () => {
      const example = mountExample(
        `<div>${writeToolbar()}<p id="apples">Vier Äpfel</p></div>`,
        createState(),
      )
      getSelection()!.selectAllChildren(example.get('#apples').element)
      expect(press(example.get('.toolbar').element)).toBe(false)
      getSelection()!.removeAllRanges()
    })

    it('can place the caret in a text that stands in the toolbar itself', () => {
      const example = mountExample('<DbfToolbar label="Bilder"><textarea></textarea></DbfToolbar>')
      const text = example.get('textarea').element
      text.focus()
      expect(press(text)).toBe(true)
    })

    it('are back in their text at once when a program for dictation has pressed a button', async () => {
      const state = createState()
      const example = mountExample(`${writeToolbar()}<textarea></textarea>`, state)
      const text = example.get('textarea').element
      const undo = findControl(example, 'Rückgängig')
      text.focus()
      undo.focus()
      click(undo, 0)
      expect(document.activeElement).toBe(text)
      expect(state.undo).toHaveBeenCalledOnce()
    })

    it('are back in their text also after a gray button, whose reason stays open', async () => {
      const example = mountExample(`${writeToolbar()}<textarea></textarea>`, createState())
      const text = example.get('textarea').element
      const redo = findControl(example, 'Wiederholen')
      text.focus()
      redo.focus()
      click(redo, 0)
      expect(document.activeElement).toBe(text)
      expect(isPopoverOpen(findReason(example, 'Es gibt nichts zu wiederholen.'))).toBe(true)
    })

    it('stay on a button that they press with the keyboard', async () => {
      const example = mountExample(`${writeToolbar()}<textarea></textarea>`, createState())
      const undo = findControl(example, 'Rückgängig')
      example.get('textarea').element.focus()
      undo.focus()
      vi.advanceTimersByTime(1)
      click(undo, 0)
      await flushPromises()
      expect(document.activeElement).toBe(undo)
    })

    it('stay on a setting in a popover of the toolbar', () => {
      const example = mountExample(
        `<DbfToolbar label="Text"><DbfToolbarGroup>
          <div popover style="display: block"><button>Linien</button></div>
        </DbfToolbarGroup></DbfToolbar><textarea></textarea>`,
      )
      const setting = findControl(example, 'Linien')
      example.get('textarea').element.focus()
      setting.focus()
      click(setting, 0)
      expect(document.activeElement).toBe(setting)
    })
  })

  it('leaves the page alone once it is gone', () => {
    const example = mountExample(`${writeToolbar()}`, createState())
    example.unmount()
    const press = new MouseEvent('click', { bubbles: true, cancelable: true })
    const gray = document.createElement('button')
    gray.setAttribute('aria-disabled', 'true')
    document.body.append(gray)
    gray.dispatchEvent(press)
    gray.remove()
    expect(press.defaultPrevented).toBe(false)
  })
})
