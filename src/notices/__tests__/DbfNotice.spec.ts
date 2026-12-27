/**
 * Checks notices: their HTML, as the manual prescribes it, and how they appear and disappear.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfNotice', () => {
  it('names its type, its title and its text, with actions below', () => {
    expect(
      renderExample(`
        <DbfNotice type="error" live="assertive" title="Der Antrag wurde nicht gesendet.">
          Die Verbindung ist abgebrochen.
          <template #actions>
            <DbfButton variant="secondary">Noch einmal senden</DbfButton>
          </template>
        </DbfNotice>`),
    ).toBe(
      canonicalize(`
        <div aria-live="assertive">
          <div class="notice notice-error">
            <p class="notice-label">Fehler</p>
            <p class="notice-title">Der Antrag wurde nicht gesendet.</p>
            <p> Die Verbindung ist abgebrochen. </p>
            <div class="actions">
              <button type="button" class="button-secondary"><span>Noch einmal senden</span></button>
            </div>
          </div>
        </div>`),
    )
  })

  it('sets the word of its type into the heading of a notice that stands on its own', () => {
    expect(
      renderExample(`
        <DbfNotice type="important" :heading-level="2" title="Die Versammlung ist verlegt.">
          <p>Sie findet am 18. März statt.</p>
        </DbfNotice>`),
    ).toBe(
      canonicalize(`
        <div class="notice notice-important">
          <h2 class="notice-title">
            <span class="notice-label">Wichtig<span class="visually-hidden">:</span></span>
            Die Versammlung ist verlegt.</h2>
          <p>Sie findet am 18. März statt.</p>
        </div>`),
    )
  })

  it.each([
    ['error', 'Fehler'],
    ['warning', 'Achtung'],
    ['info', 'Hinweis'],
    ['success', 'Erledigt'],
    ['important', 'Wichtig'],
  ])('calls the type %s “%s”', (type, word) => {
    const example = mountExample(`<DbfNotice type="${type}">Text</DbfNotice>`)
    expect(example.get(`.notice-${type} > .notice-label`).text()).toBe(word)
  })

  it('takes a more precise word than that of its type', () => {
    const example = mountExample('<DbfNotice type="success" label="Gespeichert">Text</DbfNotice>')
    expect(example.get('.notice-label').text()).toBe('Gespeichert')
  })

  it('tells nobody about itself unless the app wants it', () => {
    const example = mountExample('<DbfNotice type="info">Text</DbfNotice>')
    expect(example.find('[aria-live], [role]').exists()).toBe(false)
  })

  it.each(['polite', 'assertive'])(
    'appears in a %s region that stays on the page',
    async (live) => {
      const isOpen = ref(false)
      const example = mountExample(
        `<DbfNotice v-model:open="isOpen" type="error" live="${live}">Text</DbfNotice>`,
        { isOpen },
      )
      const region = example.get(`[aria-live="${live}"]`)
      expect(region.element.childElementCount).toBe(0)
      isOpen.value = true
      await nextTick()
      expect(region.get('.notice').text()).toContain('Text')
      isOpen.value = false
      await nextTick()
      expect(example.get(`[aria-live="${live}"]`).element).toBe(region.element)
      expect(region.element.childElementCount).toBe(0)
    },
  )

  it.each([
    ['title', '', '.notice-title'],
    ['heading', ':heading-level="2"', 'h2'],
  ])(
    'puts new words into a new %s, which tells screen readers about them',
    async (_part, attributes, selector) => {
      const title = ref('Der Antrag wurde nicht gesendet.')
      const example = mountExample(
        `<DbfNotice type="error" live="assertive" :title="title" ${attributes}>Text</DbfNotice>`,
        { title },
      )
      const before = example.get(selector).element
      title.value = 'Der Antrag wurde wieder nicht gesendet (Versuch 2).'
      await nextTick()
      expect(example.get(selector).element).not.toBe(before)
      expect(example.get(selector).text()).toContain(title.value)
    },
  )

  it('warns if it opens without telling screen readers', async () => {
    const isOpen = ref(false)
    mountExample('<DbfNotice v-model:open="isOpen" type="info">Text</DbfNotice>', { isOpen })
    expect(console.warn).not.toHaveBeenCalled()
    isOpen.value = true
    await nextTick()
    expectWarning('`live`')
    isOpen.value = false
    await nextTick()
  })

  it('passes attributes on to its outer element', () => {
    const example = mountExample('<DbfNotice id="meldung" type="info">Text</DbfNotice>')
    expect(example.get('#meldung').classes()).toContain('notice')
  })
})
