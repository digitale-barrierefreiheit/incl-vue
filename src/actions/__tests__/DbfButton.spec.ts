/**
 * Checks the button: its HTML in every variant and state, as the manual prescribes it, and which
 * clicks it reports.
 *
 * @module
 */
import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import DbfButton from '../DbfButton.vue'

/**
 * Reason that the examples of an unavailable button give.
 */
const REASON = 'Gerade gibt es keine Verbindung zum Internet.'

describe('DbfButton', () => {
  it('is a primary button that leads forward and sends no form', () => {
    expect(renderExample('<DbfButton>Weiter</DbfButton>')).toBe(
      canonicalize('<button type="button" class="button"><span>Weiter</span></button>'),
    )
  })

  it.each([
    ['primary', 'button'],
    ['secondary', 'button-secondary'],
    ['quiet', 'button-quiet'],
  ])('shows the variant %s', (variant, className) => {
    const button = mountExample(`<DbfButton variant="${variant}">Speichern</DbfButton>`)
    expect(button.get('button').classes()).toEqual([className])
  })

  it.each([
    ['backward', 'button-backward'],
    ['none', 'button-nondirectional'],
  ])('shows the direction %s', (direction, className) => {
    const button = mountExample(`<DbfButton direction="${direction}">Speichern</DbfButton>`)
    expect(button.get('button').classes()).toEqual(['button', className])
  })

  it('shows symbols around its label, hidden from screen readers', () => {
    expect(
      renderExample(`
        <DbfButton variant="secondary">
          <template #icon><span class="icon icon-print"></span></template>
          Seite drucken
          <template #trailingIcon><span class="icon icon-forward"></span></template>
        </DbfButton>`),
    ).toBe(
      canonicalize(`
        <button type="button" class="button-secondary">
          <span class="icon icon-print" aria-hidden="true"></span>
          <span> Seite drucken </span>
          <span class="icon icon-forward" aria-hidden="true"></span>
        </button>`),
    )
  })

  it('says why it is not available', () => {
    const button = mountExample(`<DbfButton disabled-reason="${REASON}">Senden</DbfButton>`)
    const { id } = button.get('p').element
    expect(id).not.toBe('')
    expect(canonicalize(button.html({ raw: true }))).toBe(
      canonicalize(`
        <button type="button" class="button" aria-disabled="true" aria-describedby="${id}">
          <span>Senden</span>
        </button>
        <p id="${id}">${REASON}</p>`),
    )
  })

  it('says what happens while it is busy', () => {
    expect(
      renderExample(`
        <DbfButton type="submit" loading loading-label="Der Antrag wird gesendet.">
          Antrag absenden
        </DbfButton>`),
    ).toBe(
      canonicalize(`
        <button type="submit" class="button" aria-busy="true"><span> Antrag absenden </span></button>
        <p role="status">Der Antrag wird gesendet.</p>`),
    )
  })

  it('keeps an empty status on the page until it is busy, so that screen readers notice it', async () => {
    const button = mount(DbfButton, {
      props: { loading: false, loadingLabel: 'Der Antrag wird gesendet.' },
    })
    const status = button.get('[role="status"]')
    expect(status.text()).toBe('')
    expect(status.classes()).toContain('visually-hidden')
    await button.setProps({ loading: true })
    expect(status.text()).toBe('Der Antrag wird gesendet.')
    expect(status.classes()).not.toContain('visually-hidden')
  })

  it('adds that it takes longer than usual as soon as its ring stands still', async () => {
    vi.useFakeTimers()
    const button = mount(DbfButton, {
      props: { loading: true, loadingLabel: 'Der Antrag wird gesendet.' },
    })
    const status = button.get('[role="status"]')
    vi.advanceTimersByTime(4999)
    await nextTick()
    expect(status.text()).toBe('Der Antrag wird gesendet.')
    vi.advanceTimersByTime(1)
    await nextTick()
    expect(status.text()).toBe('Der Antrag wird gesendet. Das dauert länger als sonst.')
    await button.setProps({ loading: false })
    expect(status.text()).toBe('')
    await button.setProps({ loading: true })
    expect(status.text()).toBe('Der Antrag wird gesendet.')
  })

  it('says in the words of the app that it takes longer than usual', async () => {
    vi.useFakeTimers()
    const button = mount(DbfButton, {
      props: {
        loading: true,
        loadingLabel: 'We are sending your message.',
        slowLabel: 'This takes longer than usual.',
      },
    })
    vi.advanceTimersByTime(5000)
    await nextTick()
    expect(button.get('[role="status"]').text()).toBe(
      'We are sending your message. This takes longer than usual.',
    )
  })

  it('passes attributes on to the button', () => {
    const button = mountExample(
      `<DbfButton id="senden" class="wide" disabled-reason="${REASON}">Senden</DbfButton>`,
    )
    expect(button.get('button').attributes('id')).toBe('senden')
    expect(button.get('button').classes()).toEqual(['wide', 'button'])
    expect(button.get('p').classes()).toEqual([])
  })

  it('reports a click', async () => {
    const send = vi.fn()
    const button = mountExample('<DbfButton @click="send">Senden</DbfButton>', { send })
    await button.get('button').trigger('click')
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.any(MouseEvent))
  })

  it.each(['loading', `disabled-reason="${REASON}"`])(
    'ignores clicks and sends no form with %s',
    async (state) => {
      const send = vi.fn()
      const submit = vi.fn((event: Event) => event.preventDefault())
      const form = mountExample(
        `<form @submit="submit"><DbfButton type="submit" ${state} @click="send">Los</DbfButton></form>`,
        { send, submit },
      )
      form.get('button').element.click()
      expect(send).not.toHaveBeenCalled()
      expect(submit).not.toHaveBeenCalled()
    },
  )

  it('sends a form while it is available', () => {
    const submit = vi.fn((event: Event) => event.preventDefault())
    const form = mountExample(
      '<form @submit="submit"><DbfButton type="submit">Los</DbfButton></form>',
      { submit },
    )
    form.get('button').element.click()
    expect(submit).toHaveBeenCalledOnce()
  })
})
