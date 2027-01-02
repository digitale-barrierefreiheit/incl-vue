/**
 * Checks the password field: its HTML, as the manual prescribes it, the eye, the rules, what screen readers hear, the
 * suggestion and what is left of a password when people leave the page.
 *
 * @module
 */
import type { DOMWrapper, VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref, type Ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import type { DbfPasswordRule } from '../password-rules.ts'

/**
 * Rule of a system that only asks for enough characters.
 */
const LENGTH: DbfPasswordRule = {
  text: 'mindestens 8 Zeichen',
  least: 8,
  count: (password) => [...password].length,
}

/**
 * Rule of a system that takes no umlauts.
 */
const LETTERS: DbfPasswordRule = {
  text: 'bei Buchstaben nur A bis Z',
  count: (password) => Number(password !== '' && !findProblem(password)),
}

/**
 * Sentence below a suggestion, without the password.
 */
const SUGGESTION =
  'Speichere dein neues Passwort oder schreib es auf, bevor du weitergehst. So lautet es, mit großen Anfangsbuchstaben und mit Leerzeichen:'

/**
 * Says what to write instead of letters that a system refuses.
 *
 * @param password - What people have written.
 * @returns The sentence, or an empty text if there is nothing to say.
 */
function findProblem(password: string): string {
  return /[äöüß]/i.test(password) ? 'Schreib ä, ö, ü und ß als ae, oe, ue und ss.' : ''
}

/**
 * A field for a new password on a page.
 */
interface ShownPasswordField {
  /** The page. */
  page: VueWrapper
  /** What the app knows of the password. */
  password: Ref<string>
  /** Input of the field. */
  input: Omit<DOMWrapper<HTMLInputElement>, 'exists'>
  /** Button that shows the password. */
  eye: Omit<DOMWrapper<HTMLElement>, 'exists'>
  /** Finds a button by its words. */
  button: (words: string) => DOMWrapper<HTMLElement>
  /** Reads what screen readers hear once the next sentence has come. */
  hear: () => Promise<string>
}

/**
 * Shows a field for a new password in a form.
 *
 * @param initialPassword - Password that the app knows from the start.
 * @returns The field.
 */
async function mountPasswordField(initialPassword = ''): Promise<ShownPasswordField> {
  const password = ref(initialPassword)
  const suggestions = ['Regen Tasse Wolke', 'Feder Kanne Tisch', 'Birne Zaun Licht']
  const page = mountExample(
    `<form>
      <DbfPasswordField
        v-model="password"
        label="Neues Passwort"
        autocomplete="new-password"
        :rules="rules"
        :problem="problem"
        :suggest="suggest" />
      <button type="reset">Leeren</button>
      <a href="#weiter">Weiter</a>
    </form>`,
    {
      password,
      rules: [LENGTH, LETTERS],
      problem: findProblem,
      suggest: () => suggestions.shift()!,
    },
  )
  await nextTick()
  return {
    page,
    password,
    input: page.get<HTMLInputElement>('.field-password > input'),
    eye: page.get<HTMLElement>('.field-password-button'),
    button: (words) =>
      page.findAll<HTMLElement>('button').find((button) => button.text() === words)!,
    hear: async () => {
      await vi.advanceTimersByTimeAsync(150)
      return page.get('[role="status"]').text()
    },
  }
}

/**
 * Lets time pass until the page shows what has changed meanwhile.
 *
 * @param seconds - How long to wait.
 */
async function wait(seconds: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(seconds * 1000)
}

describe('DbfPasswordField', () => {
  it('asks for a new password', () => {
    expect(
      renderExample(
        `<DbfPasswordField
          id="passwort"
          model-value=""
          label="Neues Passwort"
          name="passwort"
          autocomplete="new-password"
          :rules="rules"
          :suggest="() => 'Regen Tasse Wolke Feder Kanne'" />`,
        { rules: [{ ...LENGTH, text: 'mindestens 15 Zeichen', least: 15 }] },
      ),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="passwort">Neues Passwort</label>
          <p class="field-hint" id="passwort-hint">Dein Passwort braucht:</p>
          <ul class="field-rules" role="list">
            <li>
              <span id="passwort-laenge">mindestens 15 Zeichen<span class="visually-hidden">,</span></span> <span class="visually-hidden"></span>
            </li>
          </ul>
          <div class="field-password">
            <input
              class="field-input"
              id="passwort"
              name="passwort"
              type="password"
              autocomplete="new-password"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              aria-required="true"
              aria-invalid="false"
              aria-describedby="passwort-hint passwort-laenge">
            <button class="button-quiet field-password-button" type="button">
              <span class="icon icon-show" aria-hidden="true"></span>
              <span class="visually-hidden">Neues Passwort anzeigen</span>
            </button>
          </div>
          <div class="field-suggestion">
            <button class="button-secondary" type="button"><span>Passwort vorschlagen</span></button>
            <button class="button-quiet" type="button" hidden><span>Rückgängig machen</span></button>
            <p></p>
          </div>
          <p class="visually-hidden" role="status"></p>
        </div>`),
    )
  })

  it('asks for a password that people have already', () => {
    expect(
      renderExample(`
        <DbfPasswordField
          id="passwort"
          model-value=""
          label="Passwort"
          name="passwort"
          autocomplete="current-password" />`),
    ).toBe(
      canonicalize(`
        <div class="field">
          <label class="field-label" for="passwort">Passwort</label>
          <div class="field-password">
            <input
              class="field-input"
              id="passwort"
              name="passwort"
              type="password"
              autocomplete="current-password"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              aria-required="true"
              aria-invalid="false">
            <button class="button-quiet field-password-button" type="button">
              <span class="icon icon-show" aria-hidden="true"></span>
              <span class="visually-hidden">Passwort anzeigen</span>
            </button>
          </div>
          <p class="visually-hidden" role="status"></p>
        </div>`),
    )
  })

  it('shows an error between the rules and the input, and describes the input with everything above it', () => {
    const page = mountExample(
      `<DbfPasswordField
        model-value=""
        as-page-title
        aria-describedby="konto"
        label="Neues Passwort"
        hint="Für dein Passwort gilt:"
        error="Zu viele Menschen verwenden dieses Passwort."
        autocomplete="new-password"
        :rules="rules"
        :problem="() => ''" />`,
      { rules: [LENGTH, LETTERS] },
    )
    const parts = [...page.get('.field').element.children].map(({ className }) => className)
    expect(parts).toEqual([
      '',
      'field-hint',
      'field-rules',
      'field-error',
      'field-password',
      'field-problem',
      'visually-hidden',
    ])
    expect(page.get('h1 > label').text()).toBe('Neues Passwort')
    const input = page.get('input')
    expect(input.attributes('aria-invalid')).toBe('true')
    const [first, ...ids] = input.attributes('aria-describedby')!.split(' ')
    expect(first).toBe('konto')
    expect(ids.map((id) => document.getElementById(id)!.textContent)).toEqual([
      'Für dein Passwort gilt:',
      'mindestens 8 Zeichen,',
      'bei Buchstaben nur A bis Z,',
      'Fehler: Zu viele Menschen verwenden dieses Passwort.',
    ])
  })

  it('lets its buttons show as soon as the scripts run', async () => {
    const { page } = await mountPasswordField()
    expect(page.get('.field').attributes()).toHaveProperty('data-has-script', '')
  })
})

describe('the eye of a password field', () => {
  beforeEach(() => void vi.useFakeTimers())

  it('shows the password and hides it again, and says what the next press does', async () => {
    const { input, eye, hear } = await mountPasswordField()
    await eye.trigger('click')
    expect(input.element.type).toBe('text')
    expect(eye.text()).toBe('Neues Passwort verbergen')
    expect(eye.get('.icon').classes()).toEqual(['icon', 'icon-hide'])
    expect(await hear()).toBe('Dein Passwort ist jetzt zu sehen.')
    await wait(1)
    await eye.trigger('click')
    expect(input.element.type).toBe('password')
    expect(eye.text()).toBe('Neues Passwort anzeigen')
    expect(await hear()).toBe('Dein Passwort ist jetzt verborgen.')
  })

  it('counts a double click and a held Enter key once', async () => {
    const { input, eye } = await mountPasswordField()
    await eye.trigger('click')
    await eye.trigger('click')
    expect(input.element.type).toBe('text')
    const held = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
    expect(eye.element.dispatchEvent(held)).toBe(false)
  })

  it('leaves the focus in the input only while people write there', async () => {
    const { input, eye } = await mountPasswordField()
    const press = (): boolean =>
      eye.element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }))
    expect(press()).toBe(true)
    input.element.focus()
    expect(press()).toBe(false)
  })
})

describe('the rules of a password field', () => {
  beforeEach(() => void vi.useFakeTimers())

  /**
   * Reads the list of the rules.
   *
   * @param page - Page with the field.
   * @returns For every rule whether it has its check mark, and what stands hidden behind it.
   */
  function readRules(page: VueWrapper): [boolean, string][] {
    return page
      .findAll('.field-rules > li')
      .map((rule) => ['data-met' in rule.attributes(), rule.element.lastElementChild!.textContent!])
  }

  it('get their check marks while people write, and lose them again', async () => {
    const { page, input } = await mountPasswordField()
    expect(readRules(page)).toEqual([
      [false, ''],
      [false, ''],
    ])
    await input.setValue('Regen')
    expect(readRules(page)).toEqual([
      [false, 'noch nicht erfüllt'],
      [true, 'erfüllt'],
    ])
    await input.setValue('Regen für mich')
    expect(readRules(page)).toEqual([
      [true, 'erfüllt'],
      [false, 'noch nicht erfüllt'],
    ])
  })

  it('are read out after a pause, every state once', async () => {
    const { input, hear } = await mountPasswordField()
    input.element.focus()
    await input.setValue('Regen')
    await wait(3)
    expect(await hear()).toBe('')
    await wait(1)
    expect(await hear()).toBe('Noch nicht erfüllt: bisher 5, nötig mindestens 8 Zeichen.')
    await wait(20)
    expect(await hear()).toBe('')
    await input.setValue('Regen Tasse')
    await wait(4)
    expect(await hear()).toBe('Dein Passwort erfüllt alle Regeln.')
  })

  it('are read out when people go on, but not on the way to the eye', async () => {
    const { page, input, eye, hear } = await mountPasswordField()
    input.element.focus()
    await input.setValue('kurz')
    eye.element.focus()
    expect(await hear()).toBe('')
    page.get<HTMLElement>('form > a').element.focus()
    expect(await hear()).toBe('Noch nicht erfüllt: bisher 4, nötig mindestens 8 Zeichen.')
  })

  it('are not read out when only the window loses the focus', async () => {
    const { input, hear } = await mountPasswordField()
    input.element.focus()
    await input.setValue('kurz')
    await input.trigger('focusout')
    expect(await hear()).toBe('')
  })

  it('notice what a program for speech input has changed without telling the page', async () => {
    const { page, input, password } = await mountPasswordField()
    input.element.focus()
    input.element.value = 'Regen Tasse'
    await wait(1)
    expect(password.value).toBe('Regen Tasse')
    expect(readRules(page).map(([isMet]) => isMet)).toEqual([true, true])
  })

  it('keep and read out what people have written before the scripts ran', async () => {
    const password = ref('')
    const { container, start } = await openServerPage(
      `<DbfPasswordField
        v-model="password"
        label="Neues Passwort"
        autocomplete="new-password"
        :rules="rules" />`,
      { password, rules: [LENGTH] },
    )
    const input = container.querySelector('input')!
    input.focus()
    input.value = 'kurz'
    start()
    expect(password.value).toBe('kurz')
    await wait(4)
    await vi.advanceTimersByTimeAsync(150)
    expect(input.value).toBe('kurz')
    expect(container.querySelector('[role="status"]')!.textContent).toContain('bisher 4')
    input.blur()
  })

  it('say nothing where there are none', async () => {
    const page = mountExample(
      '<DbfPasswordField model-value="kurz" label="Passwort" autocomplete="current-password" />',
    )
    await page.get('input').trigger('focusout', { relatedTarget: document.body })
    await vi.advanceTimersByTimeAsync(150)
    expect(page.get('[role="status"]').text()).toBe('')
  })

  it('give way to the sentence about letters that the system refuses', async () => {
    const { page, input, hear } = await mountPasswordField()
    input.element.focus()
    await input.setValue('grün')
    expect(page.get('.field-problem').text()).toBe('Schreib ä, ö, ü und ß als ae, oe, ue und ss.')
    await wait(4)
    expect(await hear()).toBe('Schreib ä, ö, ü und ß als ae, oe, ue und ss.')
  })

  it('bring that sentence into view while people write, and then the input', async () => {
    const { page, input } = await mountPasswordField()
    const seen: Element[] = []
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      seen.push(this)
    })
    await input.setValue('ä')
    expect(seen).toEqual([])
    input.element.focus()
    await input.setValue('a')
    await input.setValue('ä')
    expect(seen.slice(-2)).toEqual([page.get('.field-problem').element, input.element])
  })
})

describe('the suggestion of a password field', () => {
  beforeEach(() => void vi.useFakeTimers())

  it('stands in the field and below it, for everyone to read', async () => {
    const { page, password, input, button, hear } = await mountPasswordField()
    await button('Passwort vorschlagen').trigger('click')
    await nextTick()
    expect(password.value).toBe('Regen Tasse Wolke')
    expect(input.element.type).toBe('text')
    const sentence = page.get('.field-suggestion > p')
    expect(sentence.text()).toBe(`${SUGGESTION} Regen Tasse Wolke`)
    expect(sentence.get('strong').attributes('translate')).toBe('no')
    expect(button('Anderes vorschlagen')).toBeDefined()
    expect(button('Rückgängig machen').element.hidden).toBe(true)
    expect(await hear()).toBe(`${SUGGESTION} Regen Tasse Wolke`)
  })

  it('needs no word about its rules, which it meets', async () => {
    const { input, button, hear } = await mountPasswordField()
    await button('Passwort vorschlagen').trigger('click')
    await wait(6)
    input.element.focus()
    await wait(4)
    expect(await hear()).toBe('')
  })

  it('is a password of their own as soon as people change it', async () => {
    const { page, input, button } = await mountPasswordField()
    await button('Passwort vorschlagen').trigger('click')
    await nextTick()
    await input.setValue('Regen Tasse Wolke!')
    expect(page.get('.field-suggestion > p').text()).toBe('')
    expect(button('Passwort vorschlagen')).toBeDefined()
    await input.setValue('Regen Tasse Wolke')
    expect(page.get('.field-suggestion > p').text()).toBe('')
  })

  it('comes once for a double click and for a held Enter key', async () => {
    const { password, button } = await mountPasswordField('Mein Wort 7')
    await button('Passwort vorschlagen').trigger('click')
    await nextTick()
    await button('Rückgängig machen').trigger('click')
    await nextTick()
    expect(password.value).toBe('Regen Tasse Wolke')
    for (const words of ['Anderes vorschlagen', 'Rückgängig machen']) {
      const held = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
      expect(button(words).element.dispatchEvent(held)).toBe(false)
    }
  })

  it('gives back what it has replaced, as it was', async () => {
    const { page, password, input, button, hear } = await mountPasswordField('Mein Wort 7')
    await button('Passwort vorschlagen').trigger('click')
    await wait(6)
    expect(button('Rückgängig machen').element.hidden).toBe(false)
    await button('Rückgängig machen').trigger('click')
    await nextTick()
    expect(password.value).toBe('Mein Wort 7')
    expect(input.element.type).toBe('password')
    expect(page.get('.field-suggestion > p').text()).toBe('')
    expect(await hear()).toBe('Im Feld steht wieder das Passwort von vorhin.')
    await wait(6)
    await button('Rückgängig machen').trigger('click')
    await nextTick()
    expect(password.value).toBe('Regen Tasse Wolke')
    expect(input.element.type).toBe('text')
    expect(await hear()).toBe(
      `Im Feld steht wieder das Passwort von vorhin. ${SUGGESTION} Regen Tasse Wolke`,
    )
  })

  it('is not read out while it is hidden', async () => {
    const { password, eye, button, hear } = await mountPasswordField()
    await button('Passwort vorschlagen').trigger('click')
    await wait(1)
    await eye.trigger('click')
    await wait(1)
    await button('Anderes vorschlagen').trigger('click')
    await wait(1)
    await button('Rückgängig machen').trigger('click')
    await nextTick()
    expect(password.value).toBe('Regen Tasse Wolke')
    expect(await hear()).toBe('Im Feld steht wieder das Passwort von vorhin.')
  })

  it('comes into view', async () => {
    const { page, button } = await mountPasswordField()
    const seen: Element[] = []
    vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (this: Element) {
      seen.push(this)
    })
    await button('Passwort vorschlagen').trigger('click')
    await nextTick()
    expect(seen).toEqual([page.get('.field-suggestion > p').element])
  })
})

describe('a password that a program for speech input writes without telling the page', () => {
  beforeEach(() => void vi.useFakeTimers())

  it('stays in the field when people press the eye right after it', async () => {
    const { password, input, eye } = await mountPasswordField('Regen')
    input.element.focus()
    input.element.value = 'Regen Tasse'
    await eye.trigger('click')
    expect(input.element.value).toBe('Regen Tasse')
    expect(password.value).toBe('Regen Tasse')
  })

  it('stays in the field while the line for screen readers changes', async () => {
    const { input, hear } = await mountPasswordField()
    input.element.focus()
    await input.setValue('Regen')
    await wait(4)
    input.element.value = 'Regen Tasse'
    expect(await hear()).toBe('Noch nicht erfüllt: bisher 5, nötig mindestens 8 Zeichen.')
    expect(input.element.value).toBe('Regen Tasse')
  })

  it('can come back when people ask for a suggestion right after it', async () => {
    const { password, input, button } = await mountPasswordField()
    input.element.focus()
    input.element.value = 'Mein Wort 7'
    button('Passwort vorschlagen').element.focus()
    await nextTick()
    await button('Passwort vorschlagen').trigger('click')
    await wait(6)
    await button('Rückgängig machen').trigger('click')
    expect(password.value).toBe('Mein Wort 7')
  })
})

describe('a password that people leave behind', () => {
  beforeEach(() => void vi.useFakeTimers())

  /**
   * Tells the page that people leave it.
   */
  async function leavePage(): Promise<void> {
    window.dispatchEvent(new Event('pagehide'))
    await nextTick()
  }

  /**
   * Sends the form, whose app finds an error and stays on the page.
   *
   * @param page - Page with the form.
   */
  function send(page: VueWrapper): void {
    const sending = new SubmitEvent('submit', { bubbles: true, cancelable: true })
    page.get('form').element.dispatchEvent(sending)
  }

  it('is hidden before the browser sends it, and whole', async () => {
    const { page, password, input, eye } = await mountPasswordField()
    await eye.trigger('click')
    input.element.value = 'Regen Tasse'
    send(page)
    expect(input.element.type).toBe('password')
    expect(password.value).toBe('Regen Tasse')
    await nextTick()
    expect(input.element.type).toBe('password')
    expect(input.element.value).toBe('Regen Tasse')
  })

  it('stays as it is when another form is sent', async () => {
    const { input, eye } = await mountPasswordField()
    await eye.trigger('click')
    const otherForm = document.body.appendChild(document.createElement('form'))
    otherForm.dispatchEvent(new SubmitEvent('submit', { bubbles: true }))
    otherForm.remove()
    await nextTick()
    expect(input.element.type).toBe('text')
  })

  it('is hidden when they come back', async () => {
    const { password, input, eye } = await mountPasswordField('Regen Tasse')
    await eye.trigger('click')
    await leavePage()
    expect(input.element.type).toBe('password')
    expect(password.value).toBe('Regen Tasse')
  })

  it('is gone once it was sent, with everything that a suggestion has replaced', async () => {
    const { page, password, input, button, hear } = await mountPasswordField('Mein Wort 7')
    await button('Passwort vorschlagen').trigger('click')
    await nextTick()
    send(page)
    await leavePage()
    expect(password.value).toBe('')
    expect(input.element.type).toBe('password')
    expect(button('Rückgängig machen').element.hidden).toBe(true)
    expect(page.get('.field-suggestion > p').text()).toBe('')
    expect(await hear()).toBe('')
    await input.setValue('Mein Wort 8')
    await leavePage()
    expect(password.value).toBe('Mein Wort 8')
  })

  it('is hidden on a page that an app keeps for later', async () => {
    const isOpen = ref(true)
    const page = mountExample(
      `<KeepAlive>
        <DbfPasswordField
          v-if="isOpen"
          model-value="Regen Tasse"
          label="Passwort"
          autocomplete="current-password" />
      </KeepAlive>`,
      { isOpen },
    )
    await page.get('.field-password-button').trigger('click')
    expect(page.get('input').attributes('type')).toBe('text')
    isOpen.value = false
    await nextTick()
    isOpen.value = true
    await nextTick()
    expect(page.get('input').attributes('type')).toBe('password')
  })

  it('leaves nothing behind when a button clears the form', async () => {
    const { page, password, input, button, hear } = await mountPasswordField('Mein Wort 7')
    await button('Passwort vorschlagen').trigger('click')
    await nextTick()
    page.get('form').element.reset()
    await wait(0)
    expect(password.value).toBe('')
    expect(input.element.type).toBe('password')
    expect(button('Rückgängig machen').element.hidden).toBe(true)
    expect(button('Passwort vorschlagen')).toBeDefined()
    expect(await hear()).toBe('')
  })
})
