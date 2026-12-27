/**
 * Checks callouts: their HTML, as the manual prescribes it, how they close and where the focus goes then.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'

/**
 * Presses „Hinweis schließen“ and waits until the callout has gone.
 *
 * @param example - Example with a callout.
 */
async function close(example: VueWrapper): Promise<void> {
  await example.get('.callout button').trigger('click')
  await flushPromises()
}

describe('DbfCallout', () => {
  afterEach(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
  })

  it('explains what stands behind it, and its words describe its button', () => {
    expect(
      renderExample(
        '<DbfCallout><strong>Neu:</strong> Du kannst dir die Termine jetzt auch als Kalender ansehen.</DbfCallout>',
      ),
    ).toBe(
      canonicalize(`
        <div class="callout">
          <p id="neu-kalender-text"><strong>Neu:</strong> Du kannst dir die Termine jetzt auch als Kalender ansehen.</p>
          <button class="button-quiet" type="button" aria-describedby="neu-kalender-text">Hinweis schließen</button>
        </div>`),
    )
  })

  it('has words of another language on its button', () => {
    const example = mountExample('<DbfCallout close-label="Close note">New</DbfCallout>')
    expect(example.get('button').text()).toBe('Close note')
  })

  it('stays away if people have closed it before', () => {
    const example = mountExample('<DbfCallout :open="false">Neu</DbfCallout>')
    expect(example.find('.callout').exists()).toBe(false)
  })

  it('tells the app that people have closed it', async () => {
    const showsNews = ref(true)
    const example = mountExample('<DbfCallout v-model:open="showsNews">Neu</DbfCallout>', {
      showsNews,
    })
    await close(example)
    expect(showsNews.value).toBe(false)
    expect(example.find('.callout').exists()).toBe(false)
  })

  it.each([
    ['the control that it explains', '<button id="target">Speichern</button>'],
    ['the first control in what it explains', '<p>Lies <a id="target" href="/">mehr</a>.</p>'],
    [
      'the chosen one of several radio buttons',
      '<fieldset><input type="radio" name="a" /><input id="target" type="radio" name="a" checked /></fieldset>',
    ],
    [
      'a control behind others that nobody can use',
      '<form><input type="hidden" /><button disabled>Senden</button><input id="target" /></form>',
    ],
    ['a text without a control', '<p id="target">Wir haben jetzt auch abends offen.</p>'],
  ])('gives the focus to %s', async (_, explained) => {
    const example = mountExample(`<DbfCallout>Neu</DbfCallout>${explained}<button>Danach</button>`)
    await close(example)
    expect(document.activeElement?.id).toBe('target')
  })

  it('gives the focus to what is around it where nothing follows', async () => {
    const example = mountExample('<main><DbfCallout>Neu</DbfCallout></main>')
    await close(example)
    expect(document.activeElement).toBe(example.get('main').element)
  })

  it('leaves the focus on its button if the app keeps it open', async () => {
    const example = mountExample(
      '<DbfCallout :open="true" @update:open="keep">Neu</DbfCallout><button>Danach</button>',
      { keep: () => undefined },
    )
    const button = example.get('.callout button').element as HTMLElement
    button.focus()
    await close(example)
    expect(document.activeElement).toBe(button)
  })

  it('lets a double click only close it, and not press what lies there afterwards', async () => {
    const save = vi.fn()
    const example = mountExample(
      '<DbfCallout>Neu</DbfCallout><button id="save" @click="save">Speichern</button>',
      { save },
    )
    await close(example)
    await example.get('#save').trigger('click', { detail: 2 })
    expect(save).not.toHaveBeenCalled()
    await example.get('#save').trigger('click', { detail: 0 })
    expect(save).toHaveBeenCalledOnce()
  })
})
