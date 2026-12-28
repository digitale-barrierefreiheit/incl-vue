/**
 * Checks dialogs: their HTML, as the manual prescribes it, how they open, close and answer, and where the focus goes.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { pressEscape, standInForDialogs } from '../../__tests__/dialogs.ts'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Button of the page and the question that it opens.
 */
const QUESTION = `
  <DbfButton variant="quiet" @click="isAsking = true">Entwurf löschen</DbfButton>
  <DbfDialog
    v-model:open="isAsking"
    title="Entwurf löschen?"
    text="Der Text ist dann weg.
      Du kannst ihn nicht zurückholen."
    action-label="Entwurf löschen"
    @action="deleteDraft" />`

/**
 * Button of the page and the task that it opens.
 */
const TASK = `
  <DbfButton variant="quiet" @click="isLinking = true">Verlinken</DbfButton>
  <DbfDialog
    v-model:open="isLinking"
    title="Link einfügen"
    action-label="Link einfügen"
    show-close
    :loading="isChecking"
    @action="insertLink">
    <DbfTextField v-model="address" label="Adresse der Seite" :error="addressError" />
    <DbfTextField v-model="words" label="Linktext" :error="wordsError" />
  </DbfDialog>`

/**
 * Creates the state of the app that sets the task.
 *
 * @returns Whether the dialog is open and waits, the answers, what is wrong with them, and what happens with them.
 */
function createTaskState() {
  return {
    isLinking: ref(false),
    isChecking: ref(false),
    address: ref(''),
    addressError: ref<string>(),
    words: ref(''),
    wordsError: ref<string>(),
    insertLink: vi.fn(),
  }
}

/**
 * Warning before the end of a session.
 */
const SESSION = `
  <DbfDialog
    v-model:open="isWarning"
    :title="title"
    :text="text"
    :action-label="actionLabel"
    :loading="isSending"
    hide-cancel
    show-close
    @action="extendSession" />`

describe('DbfDialog', () => {
  standInForDialogs()

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  })

  /**
   * Finds the dialog of an example.
   *
   * @param example - Example with a dialog.
   * @returns The dialog.
   */
  function findDialog(example: VueWrapper): HTMLDialogElement {
    return example.get<HTMLDialogElement>('dialog').element
  }

  /**
   * Finds a button of an example by its words.
   *
   * @param example - Example with buttons.
   * @param words - Words of the button.
   * @param place - Element in which it stands.
   * @returns The button.
   */
  function findButton(example: VueWrapper, words: string, place = 'dialog'): HTMLElement {
    const buttons = example.findAll<HTMLElement>(`${place} button`)
    return buttons.find((button) => button.text() === words)!.element
  }

  /**
   * Clicks on an element, and waits until the page has answered.
   *
   * @param element - Element on the page.
   * @param detail - How often the pointer has clicked, or 0 for a key.
   */
  async function click(element: HTMLElement, detail = 1): Promise<void> {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))
    await flushPromises()
  }

  /**
   * Opens the dialog of an example with the button of its page, and waits until clicks in it count.
   *
   * @param template - Template of the example.
   * @param state - Values and functions that the template uses.
   * @returns The example.
   */
  async function openWithButton(
    template: string,
    state: Record<string, unknown>,
  ): Promise<VueWrapper> {
    const example = mountExample(`<main>${template}</main>`, state)
    await click(example.get<HTMLElement>('main > button').element)
    vi.advanceTimersByTime(1000)
    return example
  }

  /**
   * Waits until the browser has reported that a dialog is closed.
   */
  async function waitForReport(): Promise<void> {
    vi.advanceTimersByTime(1)
    await nextTick()
  }

  describe('its HTML', () => {
    it('is a question with a title, a text and two answers, of which „Abbrechen“ has the focus first', () => {
      expect(renderExample(QUESTION, { isAsking: ref(false), deleteDraft: vi.fn() })).toBe(
        canonicalize(`
          <button class="button-quiet" type="button"><span>Entwurf löschen</span></button>
          <dialog class="dialog" aria-labelledby="loeschen-titel" aria-describedby="loeschen-text">
            <h2 class="dialog-title" id="loeschen-titel">Entwurf löschen?</h2>
            <p id="loeschen-text">Der Text ist dann weg. Du kannst ihn nicht zurückholen.</p>
            <form class="actions">
              <button class="button" type="submit"><span>Entwurf löschen</span></button>
              <button class="button-secondary" type="button" autofocus=""><span>Abbrechen</span></button>
            </form>
            <div class="visually-hidden" aria-live="assertive"></div>
            <div aria-live="assertive"></div>
          </dialog>`),
      )
    })

    it('is a task with fields, a form with its buttons and an empty line for error messages', () => {
      expect(
        renderExample(
          `<DbfDialog v-model:open="isLinking" title="Link einfügen" action-label="Link einfügen" @action="insertLink">
            <DbfTextField v-model="address" name="adresse" autocomplete="off" label="Adresse der Seite" hint="Zum Beispiel https://w3.org/" :error="addressError" />
          </DbfDialog>`,
          { isLinking: ref(false), address: ref(''), addressError: ref(), insertLink: vi.fn() },
        ),
      ).toBe(
        canonicalize(`
          <dialog class="dialog" aria-labelledby="link-titel">
            <h2 class="dialog-title" id="link-titel">Link einfügen</h2>
            <form class="form" novalidate="">
              <div class="field">
                <label class="field-label" for="adresse">Adresse der Seite</label>
                <p class="field-hint" id="adresse-hint">Zum Beispiel https://w3.org/</p>
                <input class="field-input" id="adresse" name="adresse" inputmode="text" autocomplete="off" aria-required="true" aria-invalid="false" aria-describedby="adresse-hint">
              </div>
              <div class="actions">
                <button class="button" type="submit"><span>Link einfügen</span></button>
                <button class="button-secondary" type="button"><span>Abbrechen</span></button>
              </div>
              <div class="visually-hidden" aria-live="assertive"></div>
            </form>
            <div aria-live="assertive"></div>
          </dialog>`),
      )
    })

    it('has a single button before the end of a session, and never a cross', () => {
      expect(
        renderExample(SESSION, {
          isWarning: ref(false),
          isSending: false,
          title: 'Möchtest du angemeldet bleiben?',
          text: 'Sonst melden wir dich um 14:35 Uhr ab.',
          actionLabel: 'Angemeldet bleiben',
          extendSession: vi.fn(),
        }),
      ).toBe(
        canonicalize(`
          <dialog class="dialog" aria-labelledby="sitzung-titel" aria-describedby="sitzung-text">
            <h2 class="dialog-title" id="sitzung-titel">Möchtest du angemeldet bleiben?</h2>
            <p id="sitzung-text">Sonst melden wir dich um 14:35 Uhr ab.</p>
            <form class="actions">
              <button class="button" type="submit" autofocus=""><span>Angemeldet bleiben</span></button>
            </form>
            <div class="visually-hidden" aria-live="assertive"></div>
            <div aria-live="assertive"></div>
          </dialog>`),
      )
    })

    it('has a cross right behind its title, if the app wants it', () => {
      const example = mountExample(
        '<DbfDialog title="Entwurf löschen?" action-label="Entwurf löschen" show-close />',
      )
      expect(canonicalize(example.get('.dialog-title + button').html())).toBe(
        canonicalize(`
          <button class="button-quiet dialog-close" type="button">
            <span class="icon icon-close" aria-hidden="true"></span>
            <span class="visually-hidden">Schließen</span>
          </button>`),
      )
    })

    it('lies at the lower edge of a phone, but never with fields', () => {
      const example = mountExample(`
        <DbfDialog title="Entwurf löschen?" action-label="Entwurf löschen" at-bottom />
        <DbfDialog title="Link einfügen" action-label="Link einfügen" at-bottom>
          <DbfTextField model-value="" label="Adresse der Seite" />
        </DbfDialog>`)
      const classes = example.findAll('dialog').map((dialog) => dialog.attributes('class'))
      expect(classes).toEqual(['dialog dialog-at-bottom', 'dialog'])
    })

    it('passes the attributes of the app on to the dialog', () => {
      const example = mountExample(
        '<DbfDialog id="frage" lang="de" title="Löschen?" action-label="Löschen" />',
      )
      expect(findDialog(example)).toMatchObject({ id: 'frage', lang: 'de' })
    })
  })

  describe('opening and closing', () => {
    it('opens and closes when the app wants it', async () => {
      const isAsking = ref(false)
      const example = mountExample(QUESTION, { isAsking, deleteDraft: vi.fn() })
      expect(findDialog(example).open).toBe(false)
      isAsking.value = true
      await nextTick()
      expect(findDialog(example).open).toBe(true)
      isAsking.value = false
      await nextTick()
      expect(findDialog(example).open).toBe(false)
    })

    it('is open from the start, if the app wants it', () => {
      const example = mountExample(QUESTION, { isAsking: ref(true), deleteDraft: vi.fn() })
      expect(findDialog(example).open).toBe(true)
    })

    it('tells the app that the browser has closed it with the Escape key', async () => {
      const isAsking = ref(true)
      const deleteDraft = vi.fn()
      const example = mountExample(QUESTION, { isAsking, deleteDraft })
      pressEscape(findDialog(example))
      await waitForReport()
      expect(isAsking.value).toBe(false)
      expect(deleteDraft).not.toHaveBeenCalled()
    })

    it.each(['Abbrechen', 'Schließen'])('closes with „%s“ and triggers nothing', async (words) => {
      const state = createTaskState()
      const example = await openWithButton(TASK, state)
      await click(findButton(example, words))
      expect(findDialog(example).open).toBe(false)
      expect(state.isLinking.value).toBe(false)
      expect(state.insertLink).not.toHaveBeenCalled()
    })

    it.each([
      ['the Escape key', (dialog: HTMLDialogElement) => pressEscape(dialog)],
      ['„Abbrechen“', (dialog: HTMLDialogElement) => dialog.querySelectorAll('button')[1]!.click()],
    ])('opens again with the next press right after %s', async (_name, close) => {
      const isAsking = ref(false)
      const example = await openWithButton(QUESTION, { isAsking, deleteDraft: vi.fn() })
      close(findDialog(example))
      await flushPromises()
      await click(findButton(example, 'Entwurf löschen', 'main >'), 0)
      expect(findDialog(example).open).toBe(true)
      await waitForReport()
      expect(findDialog(example).open).toBe(true)
      expect(isAsking.value).toBe(true)
    })

    it('stays open when people cancel the choice of a file in it', async () => {
      const isOpen = ref(true)
      const example = mountExample(
        `<DbfDialog v-model:open="isOpen" title="Bild einfügen" action-label="Bild einfügen" hide-cancel @action="insert">
          <input type="file">
        </DbfDialog>`,
        { isOpen, insert: vi.fn() },
      )
      const cancel = new Event('cancel', { bubbles: true, cancelable: true })
      example.get('[type="file"]').element.dispatchEvent(cancel)
      expect(cancel.defaultPrevented).toBe(false)
    })

    it('gives the focus back when it leaves the page while it is open', async () => {
      const isThere = ref(false)
      const example = mountExample(
        `<DbfButton @click="isThere = true">Löschen</DbfButton>
         <DbfDialog v-if="isThere" :open="true" title="Löschen?" action-label="Löschen" />`,
        { isThere },
      )
      const button = example.get('button').element
      await click(button)
      expect(document.activeElement).not.toBe(button)
      isThere.value = false
      await nextTick()
      expect(document.activeElement).toBe(button)
    })

    it('closes when the app leaves its page and keeps it for later, so that it opens again there', async () => {
      const isThere = ref(true)
      const isOpen = ref(true)
      const example = mountExample(
        `<KeepAlive>
           <DbfDialog v-if="isThere" v-model:open="isOpen" title="Löschen?" action-label="Löschen" />
         </KeepAlive>`,
        { isThere, isOpen },
      )
      isThere.value = false
      await nextTick()
      vi.runAllTimers()
      expect(isOpen.value).toBe(false)
      isThere.value = true
      await nextTick()
      expect(findDialog(example).open).toBe(false)
      isOpen.value = true
      await nextTick()
      expect(findDialog(example).open).toBe(true)
    })
  })

  describe('its action', () => {
    it('tells the app about the action and stays open until the app closes it', async () => {
      const isAsking = ref(false)
      const deleteDraft = vi.fn()
      const example = await openWithButton(QUESTION, { isAsking, deleteDraft })
      await click(findButton(example, 'Entwurf löschen'))
      expect(deleteDraft).toHaveBeenCalledOnce()
      expect(findDialog(example).open).toBe(true)
    })

    it('tells the app about the Enter key in a field, and sends nothing itself', async () => {
      const state = createTaskState()
      const example = await openWithButton(TASK, state)
      const submit = new SubmitEvent('submit', { bubbles: true, cancelable: true })
      example.get('form').element.dispatchEvent(submit)
      expect(state.insertLink).toHaveBeenCalledOnce()
      expect(submit.defaultPrevented).toBe(true)
    })

    it('shows with its first button that it waits, and closes with „Schließen“ or the Escape key', async () => {
      const state = createTaskState()
      const example = await openWithButton(TASK, state)
      state.isChecking.value = true
      await nextTick()
      const button = findButton(example, 'Link einfügen')
      expect(button.getAttribute('aria-busy')).toBe('true')
      expect(example.get('.actions').text()).not.toContain('Abbrechen')
      await click(button)
      expect(state.insertLink).not.toHaveBeenCalled()
      await click(findButton(example, 'Schließen', '.actions'))
      expect(state.isLinking.value).toBe(false)
    })
  })

  describe('the end of a session', () => {
    /**
     * Opens the warning before the end of a session.
     *
     * @returns The example, its state and the function that extends the session.
     */
    function openWarning() {
      const state = {
        isWarning: ref(true),
        isSending: ref(false),
        title: ref('Möchtest du angemeldet bleiben?'),
        text: ref('Sonst melden wir dich um 14:35 Uhr ab.'),
        actionLabel: ref('Angemeldet bleiben'),
        extendSession: vi.fn(),
      }
      return { example: mountExample(SESSION, state), ...state }
    }

    it('takes the Escape key for the action and stays open until the app closes it', async () => {
      const { example, isWarning, extendSession } = openWarning()
      pressEscape(findDialog(example))
      await waitForReport()
      expect(extendSession).toHaveBeenCalledOnce()
      expect(isWarning.value).toBe(true)
      expect(findDialog(example).open).toBe(true)
    })

    it('tells the app once about the action, also if the browser closes the dialog all the same', async () => {
      const { example, isWarning, extendSession } = openWarning()
      pressEscape(findDialog(example), false)
      await waitForReport()
      expect(extendSession).toHaveBeenCalledOnce()
      expect(isWarning.value).toBe(false)
    })

    it('only closes with the Escape key once the action is going on', async () => {
      const { example, isWarning, isSending, extendSession } = openWarning()
      isSending.value = true
      await nextTick()
      pressEscape(findDialog(example))
      await waitForReport()
      expect(extendSession).not.toHaveBeenCalled()
      expect(isWarning.value).toBe(false)
    })

    it('says a new title and a new text a moment after they have changed', async () => {
      const { example, title, text } = openWarning()
      const line = example.get('.visually-hidden[aria-live="assertive"]')
      expect(line.text()).toBe('')
      title.value = 'Wir haben dich abgemeldet.'
      text.value = 'Dein Entwurf ist gespeichert.'
      await nextTick()
      expect(line.text()).toBe('')
      vi.advanceTimersByTime(150)
      await nextTick()
      expect(line.text()).toBe('Wir haben dich abgemeldet. Dein Entwurf ist gespeichert.')
    })

    it('says nothing besides if it opens with them, or while it is closed', async () => {
      const { example, title, isWarning } = openWarning()
      isWarning.value = false
      await nextTick()
      title.value = 'Bist du noch da?'
      await nextTick()
      vi.advanceTimersByTime(150)
      title.value = 'Wir haben dich abgemeldet.'
      isWarning.value = true
      await nextTick()
      vi.advanceTimersByTime(150)
      await nextTick()
      expect(example.get('.visually-hidden[aria-live="assertive"]').text()).toBe('')
    })
  })

  describe('its first focus', () => {
    it('goes to „Abbrechen“ in a question', async () => {
      const example = await openWithButton(QUESTION, { isAsking: ref(false), deleteDraft: vi.fn() })
      expect(document.activeElement).toBe(findButton(example, 'Abbrechen'))
    })

    it('goes to the first field of a task, and not to the cross', async () => {
      const example = await openWithButton(TASK, createTaskState())
      expect(document.activeElement).toBe(example.get('input').element)
    })

    it('goes to the only button before the end of a session', () => {
      const example = mountExample(
        '<DbfDialog title="Bleiben?" action-label="Bleiben" hide-cancel :open="true" />',
      )
      expect(document.activeElement).toBe(findButton(example, 'Bleiben'))
    })

    it('goes to the chosen radio button, also if people have chosen another one in the meantime', async () => {
      const isOpen = ref(false)
      const sort = ref('titel')
      const example = mountExample(
        `<DbfDialog v-model:open="isOpen" title="Sortieren" action-label="Sortieren">
          <DbfRadioGroup v-model="sort" legend="Reihenfolge">
            <DbfRadioButton v-for="name in ['datum', 'titel', 'ort']" :key="name" :value="name">{{ name }}</DbfRadioButton>
          </DbfRadioGroup>
        </DbfDialog>`,
        { isOpen, sort },
      )
      for (const name of ['titel', 'ort']) {
        sort.value = name
        isOpen.value = true
        await nextTick()
        expect(document.activeElement).toBe(example.get(`[value="${name}"]`).element)
        isOpen.value = false
        await nextTick()
      }
    })

    it('goes to a field that the app has chosen', () => {
      const example = mountExample(
        `<DbfDialog title="Link ändern" action-label="Link ändern" :open="true">
          <DbfTextField model-value="" label="Adresse" />
          <DbfTextField model-value="" label="Linktext" autofocus />
        </DbfDialog>`,
      )
      expect(document.activeElement).toBe(example.findAll('input')[1]!.element)
    })

    it('goes to „Abbrechen“ if a task has no field that is available', () => {
      const example = mountExample(
        `<DbfDialog title="Löschen?" action-label="Löschen" show-close :open="true">
          <DbfTextField model-value="" label="Grund" hint="Den kannst du gerade nicht ändern." disabled />
        </DbfDialog>`,
      )
      expect(document.activeElement).toBe(findButton(example, 'Abbrechen'))
    })

    it('goes to the title if the window shows not both', async () => {
      const isAsking = ref(false)
      const example = mountExample(QUESTION, { isAsking, deleteDraft: vi.fn() })
      const cancel = findButton(example, 'Abbrechen')
      vi.spyOn(cancel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 300, 100, 44))
      vi.spyOn(findDialog(example), 'clientHeight', 'get').mockReturnValue(200)
      isAsking.value = true
      await nextTick()
      expect(document.activeElement).toBe(example.get('.dialog-title').element)
    })
  })

  describe('the focus afterwards', () => {
    it('goes back to the button that has opened it, also if a click has not given it the focus', async () => {
      const example = await openWithButton(QUESTION, { isAsking: ref(false), deleteDraft: vi.fn() })
      await click(findButton(example, 'Abbrechen'))
      expect(document.activeElement).toBe(findButton(example, 'Entwurf löschen', 'main >'))
    })

    it('goes to the button of a popover that has closed with the dialog', async () => {
      const example = mountExample(
        `<main>
          <button id="more">Entwurf</button>
          <div popover style="display: block">
            <DbfButton @click="isAsking = true">Löschen</DbfButton>
          </div>
          <DbfDialog v-model:open="isAsking" title="Löschen?" action-label="Löschen" />
        </main>`,
        { isAsking: ref(false) },
      )
      const popover = example.get<HTMLElement>('[popover]').element
      await click(popover.querySelector('button')!)
      popover.removeAttribute('style')
      popover.hidden = true
      pressEscape(findDialog(example))
      await waitForReport()
      expect(document.activeElement).toBe(example.get('#more').element)
    })

    it('is back before a notice appears that tells the result', async () => {
      const isAsking = ref(false)
      const isDone = ref(false)
      const reveal = vi.spyOn(Element.prototype, 'scrollIntoView')
      const example = await openWithButton(
        `${QUESTION}<DbfNotice v-model:open="isDone" type="success" title="Gelöscht." live="polite">Weg.</DbfNotice>`,
        {
          isAsking,
          isDone,
          deleteDraft: () => {
            isAsking.value = false
            isDone.value = true
          },
        },
      )
      reveal.mockClear()
      await click(findButton(example, 'Entwurf löschen'))
      expect(reveal.mock.contexts).toEqual([
        findButton(example, 'Entwurf löschen', 'main >'),
        example.get('.notice').element,
      ])
    })
  })

  describe('hasty people', () => {
    it('ignores clicks for a second after it has opened', async () => {
      const deleteDraft = vi.fn()
      const example = mountExample(`<main>${QUESTION}</main>`, {
        isAsking: ref(false),
        deleteDraft,
      })
      await click(findButton(example, 'Entwurf löschen', 'main >'))
      vi.advanceTimersByTime(999)
      await click(findButton(example, 'Entwurf löschen'), 2)
      expect(deleteDraft).not.toHaveBeenCalled()
      vi.advanceTimersByTime(1)
      await click(findButton(example, 'Entwurf löschen'))
      expect(deleteDraft).toHaveBeenCalledOnce()
    })

    it('ignores the second click of a double click that has closed it', async () => {
      const isAsking = ref(false)
      const example = await openWithButton(QUESTION, { isAsking, deleteDraft: vi.fn() })
      const opener = findButton(example, 'Entwurf löschen', 'main >')
      await click(findButton(example, 'Abbrechen'))
      vi.advanceTimersByTime(499)
      await click(opener, 2)
      expect(isAsking.value).toBe(false)
      vi.advanceTimersByTime(1)
      await click(opener)
      expect(isAsking.value).toBe(true)
    })

    it('triggers nothing with an Enter key that people hold, except in a text', async () => {
      const example = await openWithButton(
        `<DbfButton @click="isOpen = true">Schreiben</DbfButton>
         <DbfDialog v-model:open="isOpen" title="Notiz" action-label="Speichern">
           <DbfTextField model-value="" label="Titel" />
           <DbfTextArea model-value="" label="Notiz" />
         </DbfDialog>`,
        { isOpen: ref(false) },
      )
      const results = ['input', 'textarea'].map((field) => {
        const press = new KeyboardEvent('keydown', {
          key: 'Enter',
          repeat: true,
          bubbles: true,
          cancelable: true,
        })
        example.get(field).element.dispatchEvent(press)
        return press.defaultPrevented
      })
      expect(results).toEqual([true, false])
    })
  })

  describe('errors', () => {
    /**
     * What the app says about a missing address.
     */
    const NO_ADDRESS = 'Gib die Adresse der Seite ein.'

    /**
     * Opens the task with two empty fields.
     *
     * @param insertLink - What the app does with the answers.
     * @returns The example and its state.
     */
    async function openTask(insertLink: () => void) {
      const state = { ...createTaskState(), insertLink }
      const example = await openWithButton(TASK, state)
      const [addressField, wordsField] = example.findAll('input').map(({ element }) => element)
      return { example, ...state, addressField: addressField!, wordsField: wordsField! }
    }

    /**
     * Presses the Enter key in a field. Browsers then click on the first button of its form.
     *
     * @param example - Example with a dialog that has the focus in a field.
     */
    async function pressEnter(example: VueWrapper): Promise<void> {
      await click(findButton(example, 'Link einfügen'), 0)
    }

    /**
     * Reads what the line of the dialog says after a moment.
     *
     * @param example - Example with a dialog.
     * @returns The words.
     */
    async function readLine(example: VueWrapper): Promise<string> {
      vi.advanceTimersByTime(150)
      await nextTick()
      return example.get('form > .visually-hidden').text()
    }

    it('leads to the first field with an error, whose message screen readers read there', async () => {
      const task = await openTask(() => (task.wordsError.value = 'Gib den Linktext ein.'))
      await click(findButton(task.example, 'Link einfügen'))
      expect(document.activeElement).toBe(task.wordsField)
      expect(await readLine(task.example)).toBe('')
    })

    it('says the message if the focus is there already, also the same one again', async () => {
      const task = await openTask(() => (task.addressError.value = NO_ADDRESS))
      for (let attempt = 0; attempt < 2; attempt++) {
        await pressEnter(task.example)
        expect(task.example.get('form > .visually-hidden').text()).toBe('')
        expect(await readLine(task.example)).toBe(`Fehler: ${NO_ADDRESS}`)
        expect(document.activeElement).toBe(task.addressField)
      }
    })

    it('waits for the answer of a server, and does not take the last error for the new one', async () => {
      const task = await openTask(() => {
        task.addressError.value ??= NO_ADDRESS
        task.isChecking.value = attempts++ > 0
      })
      let attempts = 0
      await click(findButton(task.example, 'Link einfügen'))
      expect(document.activeElement).toBe(task.addressField)
      findButton(task.example, 'Link einfügen').focus()
      await click(findButton(task.example, 'Link einfügen'))
      expect(document.activeElement).not.toBe(task.addressField)
      task.isChecking.value = false
      await nextTick()
      expect(document.activeElement).toBe(task.addressField)
    })

    it('finds an error that appears later', async () => {
      const task = await openTask(() => undefined)
      await click(findButton(task.example, 'Link einfügen'))
      task.addressError.value = 'Diese Seite gibt es nicht.'
      await flushPromises()
      expect(document.activeElement).toBe(task.addressField)
    })

    it('leaves the focus alone once people have gone on', async () => {
      const task = await openTask(() => undefined)
      await click(findButton(task.example, 'Link einfügen'))
      task.wordsField.focus()
      task.wordsField.dispatchEvent(new InputEvent('beforeinput', { bubbles: true }))
      task.addressError.value = 'Diese Seite gibt es nicht.'
      await flushPromises()
      expect(document.activeElement).toBe(task.wordsField)
    })

    it('leaves the focus alone if the app shows an error without an action', async () => {
      const task = await openTask(() => undefined)
      findButton(task.example, 'Abbrechen').focus()
      task.addressError.value = 'Diese Seite gibt es nicht.'
      await flushPromises()
      expect(document.activeElement).toBe(findButton(task.example, 'Abbrechen'))
    })

    it('shows the field and its message', async () => {
      const show = vi.spyOn(Element.prototype, 'scrollIntoView')
      const task = await openTask(() => (task.wordsError.value = 'Gib den Linktext ein.'))
      show.mockClear()
      await click(findButton(task.example, 'Link einfügen'))
      expect(show.mock.contexts).toEqual([task.wordsField.closest('.field'), task.wordsField])
    })

    it('leads to the first choice of a group that people have to answer', async () => {
      const error = ref<string>()
      const example = await openWithButton(
        `<DbfButton @click="isOpen = true">Sortieren</DbfButton>
         <DbfDialog v-model:open="isOpen" title="Sortieren" action-label="Sortieren" @action="error = 'Wähle eine Reihenfolge.'">
           <DbfTextField model-value="" label="Suche" optional />
           <DbfRadioGroup legend="Reihenfolge" :error="error">
             <DbfRadioButton value="datum">Datum</DbfRadioButton>
             <DbfRadioButton value="titel">Titel</DbfRadioButton>
           </DbfRadioGroup>
         </DbfDialog>`,
        { isOpen: ref(false), error },
      )
      await click(findButton(example, 'Sortieren'))
      expect(document.activeElement).toBe(example.get('[value="datum"]').element)
    })

    it('is silent when it opens again', async () => {
      const task = await openTask(() => (task.addressError.value = NO_ADDRESS))
      await pressEnter(task.example)
      expect(await readLine(task.example)).not.toBe('')
      task.isLinking.value = false
      await nextTick()
      expect(task.example.get('form > .visually-hidden').text()).toBe('')
    })
  })

  describe('a notice below the buttons', () => {
    /**
     * Opens a dialog whose action fails.
     *
     * @param notice - Attributes of the notice about it.
     * @returns The example and whether the action has failed.
     */
    async function openFailing(notice: string) {
      const hasFailed = ref(false)
      const example = await openWithButton(
        `<DbfButton @click="isOpen = true">Löschen</DbfButton>
         <DbfDialog v-model:open="isOpen" title="Löschen?" action-label="Löschen" @action="hasFailed = true">
           <template #notice>
             <DbfNotice type="error" title="Nicht gelöscht." ${notice}>Versuch es noch einmal.</DbfNotice>
           </template>
         </DbfDialog>`,
        { isOpen: ref(false), hasFailed },
      )
      return { example, hasFailed }
    }

    it.each([
      'v-if="hasFailed"',
      'v-model:open="hasFailed"',
      'v-model:open="hasFailed" live="polite"',
    ])(
      'appears in a region that was there before, and comes into view, with %s',
      async (notice) => {
        const { example } = await openFailing(notice)
        const region = example.get('dialog > [aria-live="assertive"]:last-child')
        expect(region.element.matches(':empty')).toBe(true)
        const reveal = vi.spyOn(Element.prototype, 'scrollIntoView')
        const button = findButton(example, 'Löschen')
        await click(button)
        expect(region.element.firstElementChild).toBe(example.get('.notice').element)
        expect(reveal.mock.contexts).toEqual([button, example.get('.notice').element])
      },
    )
  })

  describe('a second dialog', () => {
    it('warns developers about one that opens above another', async () => {
      const isAsking = ref(false)
      mountExample(
        `<DbfDialog :open="true" title="Link einfügen" action-label="Link einfügen" />${QUESTION}`,
        { isAsking, deleteDraft: vi.fn() },
      )
      isAsking.value = true
      await nextTick()
      expectWarning('Another dialog is open')
    })

    it('may warn people before the end of their session', async () => {
      const isWarning = ref(false)
      mountExample(
        `<DbfDialog :open="true" title="Link einfügen" action-label="Link einfügen" />
         <DbfDialog v-model:open="isWarning" title="Bleiben?" action-label="Bleiben" hide-cancel />`,
        { isWarning },
      )
      isWarning.value = true
      await nextTick()
      expect(console.warn).not.toHaveBeenCalled()
    })
  })
})
