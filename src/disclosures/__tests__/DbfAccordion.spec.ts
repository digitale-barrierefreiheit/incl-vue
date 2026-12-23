/**
 * Checks the accordion: its HTML, as the manual prescribes it, how many of its areas may be open, and
 * where a clicked title stays.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { mountExample, canonicalize, renderExample } from '../../__tests__/examples.ts'

/**
 * Accordion with two questions, as the manual shows it.
 */
const QUESTIONS = `
  <DbfAccordion :heading-level="3">
    <DbfDisclosure title="Wem helfen Untertitel?">
      <p>Untertitel helfen Menschen, die gehörlos oder schwerhörig sind.</p>
    </DbfDisclosure>
    <DbfDisclosure title="Was ist eine Audiodeskription?">
      <p>Eine Stimme beschreibt in den Pausen zwischen den Dialogen, was im Bild zu sehen ist.</p>
    </DbfDisclosure>
  </DbfAccordion>`

/**
 * Reads the names by which the browser knows that only one of several areas may be open.
 *
 * @param template - Template of a page with accordions.
 * @returns The name of every area in the order of the page, or `undefined` for one without.
 */
function readNames(template: string): (string | undefined)[] {
  return mountExample(template)
    .findAll('details')
    .map((details) => details.attributes('name'))
}

describe('DbfAccordion', () => {
  it('puts a heading into every title and lets one area be open at most', () => {
    const html = renderExample(QUESTIONS).replace(/ name="[^"]+"/g, ' name="videos"')
    expect(html).toBe(
      canonicalize(`
        <div class="accordion">
          <details class="disclosure" name="videos">
            <summary class="disclosure-title">
              <h3>Wem helfen Untertitel?</h3></summary>
            <div class="disclosure-content">
              <p>Untertitel helfen Menschen, die gehörlos oder schwerhörig sind.</p>
            </div>
          </details>
          <details class="disclosure" name="videos">
            <summary class="disclosure-title">
              <h3>Was ist eine Audiodeskription?</h3></summary>
            <div class="disclosure-content">
              <p>Eine Stimme beschreibt in den Pausen zwischen den Dialogen, was im Bild zu sehen ist.</p>
            </div>
          </details>
        </div>`),
    )
  })

  it('gives its areas a name that no other accordion has', () => {
    const [first, second, third, fourth] = readNames(QUESTIONS + QUESTIONS)
    expect(first).toBeTruthy()
    expect(second).toBe(first)
    expect(third).toBeTruthy()
    expect(third).not.toBe(first)
    expect(fourth).toBe(third)
  })

  it('lets several areas be open if the app wants it', () => {
    const names = readNames(`
      <DbfAccordion :heading-level="3" multiple>
        <DbfDisclosure title="Untertitel">Text</DbfDisclosure>
        <DbfDisclosure title="Audiodeskription">Text</DbfDisclosure>
      </DbfAccordion>`)
    expect(names).toEqual([undefined, undefined])
  })

  it('shows its symbols at the end of the rows if the app wants it', () => {
    const accordion = mountExample(`
      <DbfAccordion :heading-level="4" icons-at-end>
        <DbfDisclosure>
          <template #title>Was sind <span lang="en">Closed Captions</span>?</template>
          Text
        </DbfDisclosure>
      </DbfAccordion>`)
    expect(accordion.get('.accordion').classes()).toContain('accordion-icons-at-end')
    expect(accordion.get('h4').html({ raw: true })).toBe(
      '<h4>Was sind <span lang="en">Closed Captions</span>?</h4>',
    )
  })

  it('leaves the title of a disclosure outside of it without a heading', () => {
    const example = mountExample(`${QUESTIONS}<DbfDisclosure title="Titel">Text</DbfDisclosure>`)
    expect(example.findAll('h3')).toHaveLength(2)
    expect(example.findAll('summary').at(-1)!.text()).toBe('Titel')
  })

  it('keeps a clicked title in sight, because an area above it may close', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const title = mountExample(QUESTIONS).findAll('summary')[1]!
    title.element.getBoundingClientRect = () => new DOMRect(0, -200, 0, 52)
    await title.trigger('click')
    await new Promise((resolve) => requestAnimationFrame(resolve))
    expect(scrollIntoView.mock.contexts).toEqual([title.element])
  })

  it('leaves a title where it is if nothing closes by itself', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const example = mountExample(`
      <DbfAccordion :heading-level="3" multiple>
        <DbfDisclosure title="Untertitel">Text</DbfDisclosure>
      </DbfAccordion>
      <DbfDisclosure title="Audiodeskription">Text</DbfDisclosure>`)
    for (const title of example.findAll('summary')) {
      title.element.getBoundingClientRect = () => new DOMRect(0, -200, 0, 52)
      await title.trigger('click')
    }
    await new Promise((resolve) => requestAnimationFrame(resolve))
    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})
