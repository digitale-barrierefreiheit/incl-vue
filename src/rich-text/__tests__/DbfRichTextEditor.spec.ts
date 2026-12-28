/**
 * Checks the editor for longer texts: its HTML before and after its scripts have come, its model, its buttons and its
 * dialog for links. What the buttons do with a text has tests of its own.
 *
 * @module
 */
import type { Editor, TiptapEditorHTMLElement } from '@tiptap/core'
import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref, type Ref } from 'vue'
import { standInForDialogs } from '../../__tests__/dialogs.ts'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { isPopoverOpen, standInForPopovers } from '../../__tests__/popovers.ts'

/**
 * Editor as the manual writes it.
 *
 * @param attributes - What the app writes on it beside that.
 * @returns The template.
 */
function writeEditor(attributes = ''): string {
  return `
    <form>
      <DbfRichTextEditor
        id="beitrag"
        v-model="text"
        label="Text des Beitrags"
        hint="Gib jedem Abschnitt eine Überschrift."
        name="beitrag"
        ${attributes} />
    </form>`
}

/**
 * Button of the toolbar that shows its word.
 *
 * @param command - What it stands for.
 * @param word - Its word.
 * @param attributes - What else stands on it.
 * @returns The HTML of the button.
 */
function writeSwitch(command: string, word: string, attributes = ''): string {
  return `
    <label class="toggle-button toggle-button-without-check-mark">
      <input class="toggle-button-control" type="checkbox" data-command="${command}" ${attributes}>
      ${word}
    </label>`
}

/**
 * Toolbar of an editor in which nothing has happened yet.
 */
const TOOLBAR = `
  <div class="toolbar" role="group" aria-label="Text gestalten">
    <a class="toolbar-skip" href="#beitrag">Zum Text springen</a>
    <div class="toolbar-group">
      <button type="button" class="button-secondary button-backward" data-command="undo" aria-disabled="true" aria-describedby="undo-grund">Rückgängig</button>
      <div class="popover popover-reason" popover="" id="undo-grund">Es gibt nichts rückgängig zu machen.</div>
      <button type="button" class="button-secondary" data-command="redo" aria-disabled="true" aria-describedby="redo-grund">Wiederholen</button>
      <div class="popover popover-reason" popover="" id="redo-grund">Es gibt nichts zu wiederholen.</div>
    </div>
    <div class="toolbar-group">
      ${writeSwitch('heading', 'Überschrift')}
      ${writeSwitch('bold', 'Fett')}
    </div>
    <div class="toolbar-group">
      <button type="button" class="button-secondary" data-command="link">Verlinken</button>
    </div>
    <div class="toolbar-group">
      ${writeSwitch('list', 'Liste')}
      ${writeSwitch('numbers', 'Nummerierung')}
    </div>
    <p class="visually-hidden" role="status"></p>
  </div>`

describe('DbfRichTextEditor', () => {
  standInForDialogs()
  standInForPopovers()

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  })

  /**
   * Shows an editor and waits for its scripts.
   *
   * @param text - Text of the app.
   * @param attributes - What the app writes on the editor.
   * @param state - What else its template uses.
   * @returns The form with the editor.
   */
  async function open(
    text: Ref<string>,
    attributes = '',
    state: Record<string, unknown> = {},
  ): Promise<VueWrapper> {
    const form = mountExample(writeEditor(attributes), { text, ...state })
    await vi.dynamicImportSettled()
    await nextTick()
    await nextTick()
    return form
  }

  /**
   * Finds the element in which people write.
   *
   * @param form - Form with an editor.
   * @returns The element.
   */
  function findText(form: VueWrapper): Omit<DOMWrapper<TiptapEditorHTMLElement>, 'exists'> {
    return form.get<TiptapEditorHTMLElement>('.rich-text-editor-text')
  }

  /**
   * Finds the editor of Tiptap.
   *
   * @param form - Form with an editor.
   * @returns The editor.
   */
  function findEditor(form: VueWrapper): Editor {
    return findText(form).element.editor!
  }

  /**
   * Presses a button of the toolbar.
   *
   * @param form - Form with an editor.
   * @param command - What the button stands for.
   */
  async function press(form: VueWrapper, command: string): Promise<void> {
    form.get<HTMLElement>(`[data-command="${command}"]`).element.click()
    await nextTick()
  }

  /**
   * Tells which buttons are on.
   *
   * @param form - Form with an editor.
   * @returns What they stand for.
   */
  function listOn(form: VueWrapper): (string | undefined)[] {
    const switches = form.findAll<HTMLInputElement>('input[data-command]')
    return switches
      .filter(({ element }) => element.checked)
      .map((one) => one.attributes('data-command'))
  }

  /**
   * Reads what screen readers hear a moment later.
   *
   * @param form - Form with an editor.
   * @returns The words.
   */
  async function readLine(form: VueWrapper): Promise<string> {
    await nextTick()
    vi.advanceTimersByTime(150)
    await nextTick()
    return form.get('.toolbar > [role="status"]').text()
  }

  describe('its HTML', () => {
    it('is a text area below a toolbar until its scripts come, with the keys below', () => {
      const html = renderExample(writeEditor(), {
        text: ref('<p>Jedes Bild braucht einen Text.</p>'),
      })
      expect(html.slice(0, html.indexOf('<details'))).toBe(
        canonicalize(`
          <form>
            <div class="field">
              <label class="field-label" id="beitrag-label" for="beitrag">Text des Beitrags</label>
              <p class="field-hint" id="beitrag-hint">Gib jedem Abschnitt eine Überschrift.</p>
              <div class="rich-text-editor">
                ${TOOLBAR}
                <textarea
                  class="field-input"
                  id="beitrag"
                  name="beitrag"
                  rows="10"
                  aria-required="true"
                  aria-invalid="false"
                  aria-describedby="beitrag-hint"></textarea>
              </div><details></details></div></form>`).split('<details')[0],
      )
      expect(html).toContain('Tastenkürzel')
    })

    it('puts the text in the place of the text area, which still sends it', async () => {
      const form = await open(ref('<p>Jedes Bild braucht einen Text.</p>'))
      expect(form.get('.rich-text-editor').attributes('data-has-script')).toBe('')
      const { class: classes, ...attributes } = findText(form).attributes()
      expect(classes).toContain('field-input rich-text-editor-text')
      expect(attributes).toMatchObject({
        id: 'beitrag',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': 'beitrag-label',
        'aria-describedby': 'beitrag-hint',
        'aria-required': 'true',
        'aria-invalid': 'false',
        contenteditable: 'true',
      })
      expect(findText(form).html({ raw: true })).toContain('<p>Jedes Bild braucht einen Text.</p>')
      const area = form.get('textarea')
      expect(area.attributes()).toMatchObject({ name: 'beitrag', hidden: '' })
      expect(area.attributes('id')).toBeUndefined()
    })

    it('has buttons for subheadings and English words if the app wants them', () => {
      const form = mountExample(writeEditor('subheadings english'), { text: ref('') })
      const group = form.findAll('.toolbar-group')[1]!
      expect(group.findAll('label').map((label) => label.text())).toEqual([
        'Überschrift',
        'Unterüberschrift',
        'Fett',
        'Englisch',
      ])
    })

    it.each([
      ['separate', 'toolbar'],
      ['in-blocks', 'toolbar toolbar-in-blocks'],
      ['in-frame', 'toolbar toolbar-in-frame'],
    ])('looks %s', (look, classes) => {
      const form = mountExample(writeEditor(`look="${look}"`), { text: ref('') })
      expect(form.get('.toolbar').attributes('class')).toBe(classes)
    })

    it('shows symbols alone, but „Englisch“ keeps its word', () => {
      const form = mountExample(writeEditor('labels="symbols" english'), { text: ref('') })
      expect(form.get('[data-command="undo"]').classes()).toContain('button-icon-only')
      const [bold, english] = ['bold', 'english'].map(
        (name) => form.get(`[data-command="${name}"]`).element.parentElement!,
      )
      expect(bold!.className).toBe('toggle-button')
      expect(bold!.querySelector('.icon-bold + .visually-hidden')?.textContent.trim()).toBe('Fett')
      expect(english!.className).toBe('toggle-button toggle-button-without-check-mark')
      expect(english!.querySelector('.visually-hidden')).toBeNull()
      expect(form.get('summary').text()).toBe('Symbole und Tastenkürzel')
    })

    it('shows symbols beside the words', () => {
      const form = mountExample(writeEditor('labels="both"'), { text: ref('') })
      expect(form.find('[data-command="link"] > .icon-link').exists()).toBe(true)
      expect(form.find('.toolbar-group .visually-hidden').exists()).toBe(false)
      expect(form.get('summary').text()).toBe('Tastenkürzel')
    })

    it('says what is wrong, also after its scripts have come', async () => {
      const error = ref<string | undefined>()
      const form = await open(ref(''), ':error="error"', { error })
      error.value = 'Schreib einen Text.'
      await nextTick()
      expect(form.get('.field-error').text()).toBe('Fehler: Schreib einen Text.')
      expect(findText(form).attributes('aria-invalid')).toBe('true')
      expect(findText(form).attributes('aria-describedby')).toBe('beitrag-hint beitrag-error')
    })

    it('says that nobody has to write anything', async () => {
      const form = await open(ref(''), 'optional')
      expect(form.get('label').text()).toBe('Text des Beitrags (freiwillig)')
      expect(findText(form).attributes('aria-required')).toBeUndefined()
    })
  })

  describe('its model', () => {
    it('follows what people write, and hears of it as a form does', async () => {
      const text = ref('<p>Eins</p>')
      const save = vi.fn()
      const form = await open(text, '@input="save"', { save })
      findEditor(form).commands.insertContentAt(5, ' Zwei')
      expect(text.value).toBe('<p>Eins Zwei</p>')
      expect(form.get<HTMLTextAreaElement>('textarea').element.value).toBe('<p>Eins Zwei</p>')
      expect(save).toHaveBeenCalledOnce()
      findEditor(form).commands.clearContent()
      expect(text.value).toBe('')
    })

    it('shows another text of the app', async () => {
      const text = ref('<p>Eins</p>')
      const form = await open(text)
      text.value = '<h2>Zwei</h2>'
      await nextTick()
      expect(findEditor(form).getHTML()).toBe('<h2>Zwei</h2>')
      expect(text.value).toBe('<h2>Zwei</h2>')
    })

    it('leaves a text alone until people change it', async () => {
      const text = ref('Eins\nZwei')
      const form = await open(text)
      expect(findEditor(form).getHTML()).toBe('<p>Eins</p><p>Zwei</p>')
      expect(text.value).toBe('Eins\nZwei')
    })

    it('takes over what people have written before its scripts have come', async () => {
      const text = ref('')
      const form = mountExample(writeEditor(), { text })
      const area = form.get('textarea')
      area.element.focus()
      await area.setValue('Eins\nZwei')
      await vi.dynamicImportSettled()
      await nextTick()
      await nextTick()
      expect(findEditor(form).getHTML()).toBe('<p>Eins</p><p>Zwei</p>')
      expect(document.activeElement).toBe(findText(form).element)
    })

    it('takes over what the browser has put into the text area meanwhile, as after „Zurück“', async () => {
      const text = ref('<p>Eins</p>')
      const form = mountExample(writeEditor(), { text })
      form.get<HTMLTextAreaElement>('textarea').element.value = '<p>Zwei</p>'
      await vi.dynamicImportSettled()
      await nextTick()
      await nextTick()
      expect(findEditor(form).getHTML()).toBe('<p>Zwei</p>')
      expect(text.value).toBe('<p>Zwei</p>')
    })

    it('hears of nothing while the scripts come, unless the text is another one', async () => {
      const text = ref('Eins\r\nZwei')
      const save = vi.fn()
      await open(text, '@input="save"', { save })
      expect(save).not.toHaveBeenCalled()
      expect(text.value).toBe('Eins\r\nZwei')
    })

    it('warns of a text that would lose something here, before people change it', async () => {
      const text = ref('<p>Eins</p><img src="bild.png" alt="">')
      const form = await open(text)
      const notice = form.get('.notice')
      expect(notice.attributes('id')).toBe('beitrag-warning')
      expect(notice.get('.notice-label').text()).toBe('Achtung')
      expect(notice.get('.notice-title').text()).toBe(
        'Nicht alles aus diesem Text passt in den Editor.',
      )
      expect(notice.element.nextElementSibling?.className).toBe('rich-text-editor')
      expect(findText(form).attributes('aria-describedby')).toBe('beitrag-hint beitrag-warning')
      text.value = '<p>Zwei</p>'
      await nextTick()
      await nextTick()
      expect(form.find('.notice').exists()).toBe(false)
      expect(findText(form).attributes('aria-describedby')).toBe('beitrag-hint')
    })
  })

  describe('its buttons', () => {
    it('show what holds where the caret stands', async () => {
      const form = await open(ref('<h2>Eins</h2><p>Zwei <strong>Drei</strong></p>'))
      expect(listOn(form)).toEqual(['heading', 'bold'])
      expect(form.get('[data-command="bold"]').attributes('aria-disabled')).toBe('true')
      findEditor(form).commands.setTextSelection(8)
      await nextTick()
      expect(listOn(form)).toEqual([])
      expect(form.get('[data-command="bold"]').attributes('aria-disabled')).toBeUndefined()
    })

    it('change the text, and say so while people write', async () => {
      const text = ref('<p>Eins</p>')
      const form = await open(text)
      findText(form).element.focus()
      await press(form, 'heading')
      expect(text.value).toBe('<h2>Eins</h2>')
      expect(listOn(form)).toEqual(['heading', 'bold'])
      expect(await readLine(form)).toBe('„Überschrift“ ist eingeschaltet.')
      await press(form, 'undo')
      expect(text.value).toBe('<p>Eins</p>')
      expect(await readLine(form)).toBe(
        '„Überschrift“ ist wieder ausgeschaltet. Hier steht jetzt: Eins',
      )
    })

    it('stay where they are after „Rückgängig“ with the pointer, but not after its key', async () => {
      const form = await open(ref('<p>Eins</p>'))
      const bar = form.get<HTMLElement>('.toolbar').element
      const undo = form.get('[data-command="undo"]').element
      findText(form).element.style.lineHeight = '30px'
      findText(form).element.focus()
      for (const [detail, inset] of [
        [0, ''],
        [1, '0px'],
      ] as const) {
        await press(form, 'list')
        undo.dispatchEvent(new MouseEvent('click', { bubbles: true, detail }))
        expect(bar.style.insetBlockStart).toBe(inset)
      }
    })

    it('stay as the text wants it, whatever the browser does with them', async () => {
      const form = await open(ref('<p>Eins</p>'))
      const heading = form.get<HTMLInputElement>('[data-command="heading"]').element
      vi.spyOn(findEditor(form), 'chain').mockImplementation(() => findEditor(form).can().chain())
      heading.click()
      expect(heading.checked).toBe(false)
    })

    it('say why they can do nothing', async () => {
      const form = await open(ref('<h2>Eins</h2>'))
      await press(form, 'bold')
      const reason = form
        .findAll<HTMLElement>('.popover-reason')
        .find((one) => one.text().includes('fett'))!
      expect(isPopoverOpen(reason.element)).toBe(true)
      expect(reason.text()).toBe('Überschriften sind immer fett.')
      expect(findEditor(form).getHTML()).toBe('<h2>Eins</h2>')
    })

    it('answer the keys of a text editor', async () => {
      const text = ref('<p>Eins</p>')
      const form = await open(text)
      findEditor(form).commands.selectAll()
      findText(form).element.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'b', keyCode: 66, ctrlKey: true, bubbles: true }),
      )
      expect(text.value).toBe('<p><strong>Eins</strong></p>')
    })

    it('show at once what holds after the app has added one', async () => {
      const subheadings = ref(false)
      const form = await open(ref('<h3>Eins</h3>'), ':subheadings', { subheadings })
      expect(listOn(form)).toEqual(['heading', 'bold'])
      subheadings.value = true
      await nextTick()
      await nextTick()
      expect(listOn(form)).toEqual(['subheading', 'bold'])
    })

    it('have a link before them that leads into the text', async () => {
      const form = await open(ref('<p>Eins</p>'))
      const link = form.get<HTMLElement>('.toolbar-skip').element
      const click = new MouseEvent('click', { bubbles: true, cancelable: true })
      link.dispatchEvent(click)
      expect(click.defaultPrevented).toBe(true)
      expect(document.activeElement).toBe(findText(form).element)
    })
  })

  describe('its dialog for links', () => {
    /**
     * Finds the dialog, which stands outside of the form.
     *
     * @returns The dialog.
     */
    function findDialog(): HTMLDialogElement {
      return document.querySelector<HTMLDialogElement>('body > dialog')!
    }

    /**
     * Fills in a field of the dialog.
     *
     * @param index - Number of the field.
     * @param value - What people write there.
     */
    function fillIn(index: number, value: string): void {
      const field = findDialog().querySelectorAll('input')[index]!
      field.value = value
      field.dispatchEvent(new Event('input', { bubbles: true }))
    }

    /**
     * Opens the dialog with the button, on which the focus stands.
     *
     * @param form - Form with an editor.
     * @returns The button.
     */
    async function openFromButton(form: VueWrapper): Promise<HTMLElement> {
      const { element } = form.get<HTMLElement>('[data-command="link"]')
      element.focus()
      vi.advanceTimersByTime(1)
      await press(form, 'link')
      return element
    }

    /**
     * Presses a button of the dialog.
     *
     * @param name - Name of the button.
     */
    async function pressInDialog(name: string): Promise<void> {
      vi.advanceTimersByTime(1000)
      const buttons = [...findDialog().querySelectorAll('button')]
      buttons.find((button) => button.textContent.trim() === name)!.click()
      await nextTick()
      await nextTick()
    }

    it('makes a link of the words that are marked', async () => {
      const text = ref('<p>Zum W3C</p>')
      const form = await open(text)
      findEditor(form).chain().setTextSelection({ from: 5, to: 8 }).focus().run()
      vi.advanceTimersByTime(50)
      await press(form, 'link')
      expect(findDialog().open).toBe(true)
      expect(findDialog().querySelector('h2')!.textContent).toBe('Link einfügen')
      fillIn(0, 'w3.org')
      await pressInDialog('Link einfügen')
      expect(findDialog().open).toBe(false)
      expect(text.value).toBe('<p>Zum <a href="https://w3.org">W3C</a></p>')
      expect(document.activeElement).toBe(findText(form).element)
      expect(await readLine(form)).toBe('Link eingefügt.')
    })

    it('changes a link and takes it away, and leads into the text from the button, too', async () => {
      const text = ref('<p><a href="/alt">Start</a></p>')
      const form = await open(text)
      await openFromButton(form)
      fillIn(0, '/neu')
      await pressInDialog('Link ändern')
      expect(text.value).toBe('<p><a href="/neu">Start</a></p>')
      expect(document.activeElement).toBe(findText(form).element)
      expect(await readLine(form)).toBe('Link geändert.')
      await openFromButton(form)
      await pressInDialog('Link entfernen')
      expect(text.value).toBe('<p>Start</p>')
      expect(document.activeElement).toBe(findText(form).element)
      expect(await readLine(form)).toBe('Link entfernt.')
    })

    it('leads back to where people were if they change nothing', async () => {
      const form = await open(ref('<p>Eins</p>'))
      const button = await openFromButton(form)
      await pressInDialog('Abbrechen')
      expect(document.activeElement).toBe(button)
      findText(form).element.focus()
      findEditor(form).commands.setTextSelection(3)
      await press(form, 'link')
      getSelection()!.collapse(findText(form).element, 0)
      await pressInDialog('Abbrechen')
      expect(document.activeElement).toBe(findText(form).element)
      expect(getSelection()!.focusNode!.textContent).toBe('Eins')
      expect(getSelection()!.focusOffset).toBe(2)
    })

    it('leaves the page together with the editor', async () => {
      const form = await open(ref(''))
      expect(findDialog()).not.toBeNull()
      form.unmount()
      expect(document.querySelector('dialog')).toBeNull()
    })
  })

  describe('its scripts', () => {
    it('leave people with the text area if they cannot be loaded', async () => {
      const report = vi.fn()
      vi.stubGlobal('reportError', report)
      const failure = new Error('offline')
      vi.doMock('../editing/rich-text.ts', () => {
        throw failure
      })
      vi.resetModules()
      const form = await open(ref('Eins'))
      await vi.waitFor(() => expect(report).toHaveBeenCalledOnce())
      expect(form.find('.rich-text-editor-text').exists()).toBe(false)
      expect(form.get('textarea').attributes('hidden')).toBeUndefined()
      vi.doUnmock('../editing/rich-text.ts')
      vi.unstubAllGlobals()
    })

    it('do nothing if the editor has left the page meanwhile', async () => {
      const text = ref('Eins')
      const form = mountExample(writeEditor(), { text })
      form.unmount()
      await vi.dynamicImportSettled()
      await nextTick()
      expect(document.querySelector('.rich-text-editor-text')).toBeNull()
    })

    it('leave nothing behind', async () => {
      const form = await open(ref('Eins'))
      const { element } = findText(form)
      form.unmount()
      expect(element.editor).toBeUndefined()
    })
  })
})
