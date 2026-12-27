/**
 * Checks the disclosure: its HTML, as the manual prescribes it, and everything that opens and closes
 * it.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Leads the browser to a section of the page, as a link does.
 *
 * @param hash - Section, with a `#` before its id.
 */
async function goToSection(hash: string): Promise<void> {
  window.history.replaceState(null, '', `/${hash}`)
  window.dispatchEvent(new Event('hashchange'))
  await nextTick()
}

/**
 * Waits until the browser has told that an area has opened or closed.
 *
 * @param area - Area that opens or closes.
 */
async function waitForToggle(area: Element): Promise<void> {
  await new Promise((resolve) => area.addEventListener('toggle', resolve, { once: true }))
  await nextTick()
}

describe('DbfDisclosure', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('opens an area below its title', () => {
    expect(
      renderExample(`
        <DbfDisclosure title="Was ist eine Audiodeskription?">
          <p>
            Eine Stimme beschreibt in den Pausen zwischen den
            Dialogen, was im Bild zu sehen ist.
          </p>
        </DbfDisclosure>`),
    ).toBe(
      canonicalize(`
        <details class="disclosure">
          <summary class="disclosure-title">Was ist eine Audiodeskription?</summary>
          <div class="disclosure-content">
            <p>
              Eine Stimme beschreibt in den Pausen zwischen den
              Dialogen, was im Bild zu sehen ist.
            </p>
          </div>
        </details>`),
    )
  })

  it('takes a title with a word in another language from its slot, without a space at its end', () => {
    const disclosure = mountExample(`
      <DbfDisclosure title="Nicht zu sehen">
        <template #title>
          Was sind <span lang="en">Closed Captions</span>?
        </template>
        Text
      </DbfDisclosure>`)
    expect(disclosure.get('summary').html({ raw: true })).toContain(
      '>Was sind <span lang="en">Closed Captions</span>?</summary>',
    )
  })

  it('opens or closes once while people hold the Enter key', () => {
    const disclosure = mountExample('<DbfDisclosure title="Titel">Text</DbfDisclosure>')
    const press = new KeyboardEvent('keydown', { key: 'Enter', repeat: true, cancelable: true })
    disclosure.get('summary').element.dispatchEvent(press)
    expect(press.defaultPrevented).toBe(true)
  })

  it('puts its id on the area, because only then a link opens it', () => {
    const disclosure = mountExample(
      '<DbfDisclosure id="audiodeskription" title="Titel">Text</DbfDisclosure>',
    )
    expect(disclosure.get('.disclosure-content').attributes('id')).toBe('audiodeskription')
    expect(disclosure.get('details').attributes()).not.toHaveProperty('id')
  })

  it('opens and closes with a click on its title, also without a model', async () => {
    const disclosure = mountExample('<DbfDisclosure title="Titel">Text</DbfDisclosure>')
    const details = disclosure.get('details').element
    expect(details.open).toBe(false)
    await disclosure.get('summary').trigger('click')
    await waitForToggle(details)
    expect(details.open).toBe(true)
    await disclosure.get('summary').trigger('click')
    await waitForToggle(details)
    expect(details.open).toBe(false)
  })

  it('opens and closes with its model', async () => {
    const open = ref(true)
    const disclosure = mountExample(
      '<DbfDisclosure v-model:open="open" title="Titel">Text</DbfDisclosure>',
      { open },
    )
    const details = disclosure.get('details').element
    expect(details.open).toBe(true)
    open.value = false
    await nextTick()
    expect(details.open).toBe(false)
  })

  it('tells its model when the browser opens it, as for a search in the page', async () => {
    const open = ref(false)
    const disclosure = mountExample(
      '<DbfDisclosure v-model:open="open" title="Titel">Text</DbfDisclosure>',
      { open },
    )
    const details = disclosure.get('details').element
    details.open = true
    await waitForToggle(details)
    expect(open.value).toBe(true)
  })

  it('stays open if someone has opened it before the scripts of the page have arrived', async () => {
    const open = ref(false)
    const { container, start } = await openServerPage(
      '<DbfDisclosure v-model:open="open" title="Titel">Text</DbfDisclosure>',
      { open },
    )
    container.querySelector('details')!.open = true
    start()
    await flushPromises()
    expect(open.value).toBe(true)
    expect(container.querySelector('details')!.open).toBe(true)
  })

  it('opens if the address leads to its area when the page opens', async () => {
    window.history.replaceState(null, '', '/#h%C3%B6ren')
    const disclosure = mountExample('<DbfDisclosure id="hören" title="Titel">Text</DbfDisclosure>')
    await nextTick()
    expect(disclosure.get('details').element.open).toBe(true)
  })

  it('opens when a link leads to its area, and to no other', async () => {
    const disclosure = mountExample(`
      <DbfDisclosure id="sehen" title="Sehen">Text</DbfDisclosure>
      <DbfDisclosure title="Fühlen">Text</DbfDisclosure>`)
    const [seeing, feeling] = disclosure.findAll('details')
    await goToSection('#hören')
    expect(seeing!.element.open).toBe(false)
    await goToSection('#sehen')
    expect(seeing!.element.open).toBe(true)
    await goToSection('')
    expect(seeing!.element.open).toBe(true)
    expect(feeling!.element.open).toBe(false)
  })

  it('survives an address that nobody can decode', async () => {
    const disclosure = mountExample('<DbfDisclosure id="100%" title="Titel">Text</DbfDisclosure>')
    await goToSection('#100%')
    expect(disclosure.get('details').element.open).toBe(true)
  })

  it('warns if it has no title', () => {
    mountExample('<DbfDisclosure>Text</DbfDisclosure>')
    expectWarning('A disclosure needs a `title`')
  })
})
