/**
 * Checks the dialog for links: its HTML, as the manual prescribes it, what stands in its fields when it opens, and what
 * it says about wrong answers.
 *
 * @module
 */
import { mount, type DOMWrapper, type VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { pressEscape, standInForDialogs } from '../../__tests__/dialogs.ts'
import { canonicalize } from '../../__tests__/examples.ts'
import type { PlacedLink } from '../editing/text-links.ts'
import LinkDialog from '../LinkDialog.vue'

/**
 * Place in a text where nothing is marked and no link stands.
 */
const NOTHING: PlacedLink = { from: 1, to: 1, address: '', words: '' }

/**
 * Place in a text where words are marked.
 */
const MARKED: PlacedLink = { from: 1, to: 11, address: '', words: 'Sommerfest' }

/**
 * Link in a text.
 */
const LINK: PlacedLink = { from: 1, to: 4, address: 'https://w3.org/', words: 'W3C' }

describe('LinkDialog', () => {
  standInForDialogs()

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] })
  })

  /**
   * Puts the dialog on the page.
   *
   * @returns The dialog, which is closed.
   */
  function mountDialog(): VueWrapper {
    const example = mount(LinkDialog, {
      attachTo: document.body,
      props: {
        place: undefined,
        'onUpdate:place': (place: PlacedLink | undefined) => example.setProps({ place }),
      },
    })
    return example
  }

  /**
   * Opens the dialog for a place in the text.
   *
   * @param example - The dialog.
   * @param place - The place.
   */
  async function open(example: VueWrapper, place: PlacedLink): Promise<void> {
    await example.setProps({ place })
    vi.advanceTimersByTime(1000)
  }

  /**
   * Opens a new dialog for a place in the text.
   *
   * @param place - The place.
   * @returns The dialog.
   */
  async function openFor(place: PlacedLink): Promise<VueWrapper> {
    const example = mountDialog()
    await open(example, place)
    return example
  }

  /**
   * Finds the fields for address and words.
   *
   * @param example - The dialog.
   * @returns Both inputs.
   */
  function findFields(example: VueWrapper): DOMWrapper<HTMLInputElement>[] {
    return example.findAll('input')
  }

  /**
   * Reads what stands in the fields.
   *
   * @param example - The dialog.
   * @returns Address and words.
   */
  function readFields(example: VueWrapper): string[] {
    return findFields(example).map(({ element }) => element.value)
  }

  /**
   * Fills in both fields.
   *
   * @param example - The dialog.
   * @param address - The address.
   * @param words - The words.
   */
  async function fillIn(example: VueWrapper, address: string, words: string): Promise<void> {
    const [addressField, wordsField] = findFields(example)
    await addressField!.setValue(address)
    await wordsField!.setValue(words)
  }

  /**
   * Presses a button of the dialog.
   *
   * @param example - The dialog.
   * @param name - Name of the button.
   */
  async function press(example: VueWrapper, name: string): Promise<void> {
    const button = example.findAll('button').find((one) => one.text() === name)!
    button.element.click()
    await nextTick()
    await nextTick()
  }

  it('asks for the address and the words of a new link', async () => {
    const example = await openFor(NOTHING)
    expect(canonicalize(example.html({ raw: true }))).toBe(
      canonicalize(`
        <dialog class="dialog" aria-labelledby="link-titel" open>
          <h2 class="dialog-title" id="link-titel">Link einfügen</h2>
          <form class="form" novalidate>
            <div class="field">
              <label class="field-label" for="link-adresse">Adresse der Seite</label>
              <p class="field-hint" id="link-adresse-hint">Zum Beispiel https://w3.org/</p>
              <input
                class="field-input"
                id="link-adresse"
                name="adresse"
                inputmode="url"
                autocomplete="off"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                aria-required="true"
                aria-invalid="false"
                aria-describedby="link-adresse-hint"
                autofocus>
            </div>
            <div class="field">
              <label class="field-label" for="link-text">Linktext</label>
              <p class="field-hint" id="link-text-hint">Diese Wörter werden zum Link. Nenne das Ziel, etwa „Programm des Sommerfests“.</p>
              <input
                class="field-input"
                id="link-text"
                name="linktext"
                inputmode="text"
                autocomplete="off"
                aria-required="true"
                aria-invalid="false"
                aria-describedby="link-text-hint">
            </div>
            <div class="actions">
              <button type="submit" class="button"><span>Link einfügen</span></button>
              <button type="button" class="button-secondary"><span>Abbrechen</span></button>
            </div>
            <div class="visually-hidden" aria-live="assertive"></div>
          </form>
        </dialog>`),
    )
  })

  it('changes a link, whose old address is marked, or takes it away', async () => {
    const example = await openFor(LINK)
    expect(example.get('h2').text()).toBe('Link ändern')
    expect(example.findAll('button').map((button) => [button.text(), button.classes()[0]])).toEqual(
      [
        ['Link ändern', 'button'],
        ['Abbrechen', 'button-secondary'],
        ['Link entfernen', 'button-quiet'],
      ],
    )
    expect(readFields(example)).toEqual(['https://w3.org/', 'W3C'])
    const { element } = findFields(example)[0]!
    expect(document.activeElement).toBe(element)
    expect([element.selectionStart, element.selectionEnd]).toEqual([0, 15])
  })

  it('takes the words that are marked in the text', async () => {
    expect(readFields(await openFor(MARKED))).toEqual(['', 'Sommerfest'])
  })

  it('tells about the link, with a whole address and without space around the words', async () => {
    const example = await openFor(MARKED)
    await fillIn(example, ' www.w3.org ', ' W3C ')
    await press(example, 'Link einfügen')
    expect(example.emitted('put')).toEqual([
      [MARKED, { address: 'https://www.w3.org', words: 'W3C' }],
    ])
    expect(example.get('dialog').attributes('open')).toBeUndefined()
    vi.runAllTimers()
    expect(example.emitted('cancel')).toBeUndefined()
  })

  it('tells that people want no link any more', async () => {
    const example = await openFor(LINK)
    await press(example, 'Link entfernen')
    expect(example.emitted('remove')).toEqual([[LINK]])
    expect(example.get('dialog').attributes('open')).toBeUndefined()
  })

  it('keeps what people have written before „Abbrechen“', async () => {
    const example = await openFor(NOTHING)
    await fillIn(example, 'w3', 'Zum W3C')
    await press(example, 'Abbrechen')
    expect(example.emitted('cancel')).toHaveLength(1)
    await open(example, NOTHING)
    expect(readFields(example)).toEqual(['w3', 'Zum W3C'])
  })

  it('does not keep what the text has filled in, nor what has become a link', async () => {
    const example = await openFor(LINK)
    pressEscape(example.get('dialog').element)
    await nextTick()
    expect(example.emitted('cancel')).toHaveLength(1)
    await open(example, NOTHING)
    expect(readFields(example)).toEqual(['', ''])
    await fillIn(example, '/', 'Start')
    await press(example, 'Link einfügen')
    await open(example, NOTHING)
    expect(readFields(example)).toEqual(['', ''])
  })

  it.each([
    ['', 'W3C', ['Fehler: Gib die Adresse der Seite ein, etwa https://w3.org/.'], 0],
    ['w3', 'W3C', ['Fehler: Gib die Adresse vollständig ein, etwa https://w3.org/.'], 0],
    ['w3.org', ' ', ['Fehler: Gib die Wörter ein, die zum Link werden.'], 1],
    [
      ' ',
      '',
      [
        'Fehler: Gib die Adresse der Seite ein, etwa https://w3.org/.',
        'Fehler: Gib die Wörter ein, die zum Link werden.',
      ],
      0,
    ],
  ])('says what is wrong with „%s“ and „%s“', async (address, words, messages, field) => {
    const example = await openFor(NOTHING)
    await fillIn(example, address, words)
    await press(example, 'Link einfügen')
    expect(example.findAll('.field-error').map((error) => error.text())).toEqual(messages)
    expect(document.activeElement).toBe(findFields(example)[field]!.element)
    expect(example.emitted('put')).toBeUndefined()
  })

  it('has forgotten the errors when it opens again', async () => {
    const example = await openFor(NOTHING)
    await press(example, 'Link einfügen')
    expect(example.find('.field-error').exists()).toBe(true)
    await press(example, 'Abbrechen')
    await open(example, NOTHING)
    expect(example.find('.field-error').exists()).toBe(false)
  })
})
