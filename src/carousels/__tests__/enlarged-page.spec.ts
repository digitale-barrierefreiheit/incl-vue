/**
 * Checks that a carousel notices when someone enlarges the page with two fingers.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountExample } from '../../__tests__/examples.ts'

/**
 * Carousel with three pictures.
 */
const CAROUSEL = `
  <DbfCarousel label="Fotos">
    <DbfCarouselItem v-for="number in 3" :key="number">
      <img src="1.jpg" alt="Ein Fest" width="4" height="3">
    </DbfCarouselItem>
  </DbfCarousel>`

describe('a page that someone enlarges with two fingers', () => {
  /**
   * The part of the page that shows on the screen.
   */
  let view: EventTarget & {
    /** How many times larger than usual the page shows. */
    scale: number
  }

  /**
   * Enlarges the page or lets it shrink.
   *
   * @param scale - How many times larger than usual it shows then.
   */
  async function enlarge(scale: number): Promise<void> {
    view.scale = scale
    view.dispatchEvent(new Event('resize'))
    await flushPromises()
  }

  /**
   * Tells whether the list of the carousel leaves the fingers to the page.
   *
   * @returns Whether it does.
   */
  function isListStill(): boolean {
    return document.querySelector('.carousel')!.getAttribute('data-enlarged') === ''
  }

  beforeEach(() => {
    view = Object.assign(new EventTarget(), { scale: 1 })
    vi.stubGlobal('visualViewport', view)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('keeps the list still until it has its usual size again', async () => {
    mountExample(CAROUSEL)
    await flushPromises()
    expect(isListStill()).toBe(false)
    await enlarge(3)
    expect(isListStill()).toBe(true)
    await enlarge(1.005)
    expect(isListStill()).toBe(false)
  })

  it('keeps the list still from the start if it is enlarged already', async () => {
    view.scale = 2
    mountExample(CAROUSEL)
    await flushPromises()
    expect(isListStill()).toBe(true)
  })

  it('is no longer watched once the carousel has left the page', () => {
    const stopListening = vi.spyOn(view, 'removeEventListener')
    mountExample(CAROUSEL).unmount()
    expect(stopListening).toHaveBeenCalledWith('resize', expect.any(Function))
  })
})
