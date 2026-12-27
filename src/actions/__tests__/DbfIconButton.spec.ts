/**
 * Checks the button that shows only a symbol.
 *
 * @module
 */
import { describe, expect, it, vi } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { standInForPopovers } from '../../__tests__/popovers.ts'
import { readTooltip } from '../../__tests__/tooltips.ts'

describe('DbfIconButton', () => {
  it('shows a symbol and tells screen readers its name', () => {
    expect(renderExample('<DbfIconButton icon="close" label="Schließen" />')).toBe(
      canonicalize(`
        <button type="button" class="button-quiet button-icon-only">
          <span class="icon icon-close" aria-hidden="true"></span>
          <span class="visually-hidden">Schließen</span>
        </button>`),
    )
  })

  it('shows the variant with a frame', () => {
    const button = mountExample(
      '<DbfIconButton icon="search" label="Suchen" variant="secondary" />',
    )
    expect(button.get('button').classes()).toEqual(['button-icon-only', 'button-secondary'])
  })

  it('reports a click', async () => {
    const close = vi.fn()
    const button = mountExample('<DbfIconButton icon="close" label="Schließen" @click="close" />', {
      close,
    })
    await button.get('button').trigger('click')
    expect(close).toHaveBeenCalledExactlyOnceWith(expect.any(MouseEvent))
  })

  describe('in a browser that knows popovers', () => {
    standInForPopovers()

    it('shows its name to everyone who points at it', () => {
      const button = mountExample('<DbfIconButton icon="print" label="Drucken" />')
      expect(readTooltip(button.get('button').element)).toBe('Drucken')
    })
  })
})
