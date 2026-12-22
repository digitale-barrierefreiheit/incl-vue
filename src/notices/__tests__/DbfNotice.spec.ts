/**
 * Checks notices: their HTML, as the manual prescribes it, and how they appear and disappear.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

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
        <div role="alert">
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
    expect(example.find('[role]').exists()).toBe(false)
  })

  it.each([
    ['polite', 'status'],
    ['assertive', 'alert'],
  ])('appears in a %s region that stays on the page', async (live, role) => {
    const isOpen = ref(false)
    const example = mountExample(
      `<DbfNotice v-model:open="isOpen" type="error" live="${live}">Text</DbfNotice>`,
      { isOpen },
    )
    const region = example.get(`[role="${role}"]`)
    expect(region.element.childElementCount).toBe(0)
    isOpen.value = true
    await nextTick()
    expect(region.get('.notice').text()).toContain('Text')
    isOpen.value = false
    await nextTick()
    expect(example.get(`[role="${role}"]`).element).toBe(region.element)
    expect(region.element.childElementCount).toBe(0)
  })

  it('leaves the page alone as it opens', async () => {
    const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView')
    const isOpen = ref(false)
    mountExample('<DbfNotice v-model:open="isOpen" type="info" live="polite">Text</DbfNotice>', {
      isOpen,
    })
    isOpen.value = true
    await nextTick()
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('passes attributes on to its outer element', () => {
    const example = mountExample('<DbfNotice id="meldung" type="info">Text</DbfNotice>')
    expect(example.get('#meldung').classes()).toContain('notice')
  })
})
