/**
 * Checks how people get from one item of a carousel to the next, and what screen readers say about it.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { mountExample } from '../../__tests__/examples.ts'
import {
  changeRoom,
  findList,
  letPass,
  readFront,
  reduceMotion,
  useDrawnList,
} from './drawn-list.ts'

/**
 * Carousel with five drawings, of which the second has a caption.
 */
const DRAWINGS = `
  <DbfCarousel label="Zeichnungen" item-label="Zeichnung">
    <DbfCarouselItem
      v-for="number in 5"
      :key="number"
      :caption="number === 2 ? ' So beginnt es. ' : undefined">
      <img :src="number + '.svg'" :alt="'Bild ' + number" width="1600" height="900">
    </DbfCarouselItem>
  </DbfCarousel>`

/**
 * Carousel with five cards.
 */
const EVENTS = `
  <DbfCarousel label="Termine" item-label="Termin">
    <DbfCard v-for="number in 5" :key="number" :to="'/termine/' + number" :heading-level="3">
      <template #title> Fest {{ number }} </template>
      Text
    </DbfCard>
  </DbfCarousel>`

/**
 * Shows a carousel as soon as its scripts have arrived.
 *
 * @param template - Template of the carousel.
 * @returns The mounted example.
 */
async function openCarousel(template = DRAWINGS): Promise<VueWrapper> {
  const carousel = mountExample(template)
  await flushPromises()
  return carousel
}

/**
 * Presses a button.
 *
 * @param carousel - The mounted example.
 * @param name - Name of the button.
 */
async function press(carousel: VueWrapper, name: 'Voriges Bild' | 'Nächstes Bild'): Promise<void> {
  const button = carousel.findAll('button').find((other) => other.text() === name)!
  button.element.focus()
  button.element.click()
  await flushPromises()
}

/**
 * Presses a key on an element.
 *
 * @param element - Element with the focus.
 * @param key - Name of the key.
 * @param options - Other keys that are held, and whether this one is held already.
 * @returns Whether the browser still does itself what the key is for.
 */
async function pressKey(
  element: Element,
  key: string,
  options: KeyboardEventInit = {},
): Promise<boolean> {
  const isFree = element.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options }),
  )
  await flushPromises()
  return isFree
}

/**
 * Describes everything that tells where people are.
 *
 * @param carousel - The mounted example.
 * @returns The number, the filled dots and the buttons that are not available.
 */
function readPlace(carousel: VueWrapper): Record<string, unknown> {
  const dots = carousel.findAll('.carousel-dots > span')
  return {
    number: carousel.get('.carousel-count').text(),
    filled: dots.flatMap((dot, position) =>
      dot.attributes('data-in-view') === '' ? [position + 1] : [],
    ),
    unavailable: carousel.findAll('[aria-disabled="true"]').map((button) => button.text()),
  }
}

/**
 * Tells what screen readers say about a step.
 *
 * @param carousel - The mounted example.
 * @returns The words that stand in the line for them a moment after the step.
 */
async function hear(carousel: VueWrapper): Promise<string> {
  await letPass(150)
  return carousel.get('[role="status"]').text()
}

describe('the buttons of a carousel', () => {
  useDrawnList()

  it('lead one item on or back, and dots and number say so at once', async () => {
    const carousel = await openCarousel()
    expect(readPlace(carousel)).toEqual({
      number: 'Zeichnung 1 von 5',
      filled: [1],
      unavailable: ['Voriges Bild'],
    })
    await press(carousel, 'Nächstes Bild')
    expect(readFront()).toBe(1)
    expect(readPlace(carousel)).toEqual({
      number: 'Zeichnung 2 von 5',
      filled: [2],
      unavailable: [],
    })
    await press(carousel, 'Voriges Bild')
    expect(readFront()).toBe(0)
    expect(readPlace(carousel).number).toBe('Zeichnung 1 von 5')
  })

  it('lead no further than to the last item, where a gray button keeps the focus', async () => {
    const carousel = await openCarousel()
    for (let step = 1; step <= 5; step += 1) await press(carousel, 'Nächstes Bild')
    expect(readFront()).toBe(4)
    expect(readPlace(carousel)).toEqual({
      number: 'Zeichnung 5 von 5',
      filled: [5],
      unavailable: ['Nächstes Bild'],
    })
    const button = document.activeElement!
    expect(button.textContent).toBe('Nächstes Bild')
    expect(document.getElementById(button.getAttribute('aria-describedby')!)!.textContent).toBe(
      'Zeichnung 5 von 5',
    )
  })

  it('let the list glide, unless people have asked their device for less motion', async () => {
    const carousel = await openCarousel()
    const list = findList()
    await press(carousel, 'Nächstes Bild')
    expect(list.scrollTo).toHaveBeenLastCalledWith({ left: 410, behavior: 'smooth' })
    reduceMotion(true)
    await press(carousel, 'Nächstes Bild')
    expect(list.scrollTo).toHaveBeenLastCalledWith({ left: 820, behavior: 'instant' })
  })

  it('let screen readers say the number of the picture, its alternative text and its caption', async () => {
    const carousel = await openCarousel()
    await press(carousel, 'Nächstes Bild')
    expect(await hear(carousel)).toBe('Zeichnung 2 von 5: Bild 2. So beginnt es.')
    await press(carousel, 'Nächstes Bild')
    expect(await hear(carousel)).toBe('Zeichnung 3 von 5: Bild 3')
  })

  it('let them say only the number again if they lead nowhere', async () => {
    const carousel = await openCarousel()
    await press(carousel, 'Voriges Bild')
    expect(await hear(carousel)).toBe('Zeichnung 1 von 5')
    await press(carousel, 'Voriges Bild')
    expect(carousel.get('[role="status"]').text()).toBe('')
    expect(await hear(carousel)).toBe('Zeichnung 1 von 5')
  })

  it('count once while people hold the Enter key on them', async () => {
    const carousel = await openCarousel()
    const button = carousel.get('button:last-child').element
    expect(await pressKey(button, 'Enter')).toBe(true)
    expect(await pressKey(button, 'Enter', { repeat: true })).toBe(false)
  })
})

describe('the buttons of a carousel with several cards in view', () => {
  useDrawnList({ width: 700, items: 2 })

  it('fill the dots of all cards in view, and say their numbers', async () => {
    const carousel = await openCarousel(EVENTS)
    expect(readPlace(carousel)).toEqual({
      number: '1 bis 2 von 5',
      filled: [1, 2],
      unavailable: ['Voriges Bild'],
    })
    for (let step = 1; step <= 3; step += 1) await press(carousel, 'Nächstes Bild')
    expect(readFront()).toBe(3)
    expect(readPlace(carousel)).toEqual({
      number: '4 bis 5 von 5',
      filled: [4, 5],
      unavailable: ['Nächstes Bild'],
    })
  })

  it('lead no further once the last card is in view', async () => {
    const carousel = await openCarousel(EVENTS)
    for (let step = 1; step <= 4; step += 1) await press(carousel, 'Nächstes Bild')
    expect(readFront()).toBe(3)
    expect(await hear(carousel)).toBe('4 bis 5 von 5')
  })

  it('let screen readers name the card that has come into view', async () => {
    const carousel = await openCarousel(EVENTS)
    await press(carousel, 'Nächstes Bild')
    expect(await hear(carousel)).toBe('Termin 3 von 5: Fest 3')
    await press(carousel, 'Nächstes Bild')
    await press(carousel, 'Voriges Bild')
    expect(await hear(carousel)).toBe('Termin 2 von 5: Fest 2')
  })
})

describe('the keys on the list of a carousel', () => {
  useDrawnList()

  it.each([
    ['ltr', 'ArrowRight', 'ArrowLeft'],
    ['rtl', 'ArrowLeft', 'ArrowRight'],
  ])('lead one item on and back in a text that is %s', async (direction, onwards, back) => {
    document.documentElement.dir = direction
    const carousel = await openCarousel()
    expect(await pressKey(findList(), onwards)).toBe(false)
    await pressKey(findList(), onwards)
    expect(readFront()).toBe(2)
    expect(await hear(carousel)).toBe('Zeichnung 3 von 5: Bild 3')
    await pressKey(findList(), back)
    expect(readFront()).toBe(1)
    expect(readPlace(carousel).number).toBe('Zeichnung 2 von 5')
  })

  it('lead to the last item and to the first one, without all others flying by', async () => {
    const carousel = await openCarousel()
    await pressKey(findList(), 'End')
    expect(findList().scrollTo).toHaveBeenLastCalledWith({ left: 1640, behavior: 'instant' })
    expect(await hear(carousel)).toBe('Zeichnung 5 von 5: Bild 5')
    await pressKey(findList(), 'Home')
    expect(findList().scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: 'instant' })
    expect(await hear(carousel)).toBe('Zeichnung 1 von 5: Bild 1')
  })

  it('let screen readers name the last of several cards, also when nothing moves', async () => {
    await changeRoom(700, 2)
    const carousel = await openCarousel(EVENTS)
    for (const time of ['first', 'second']) {
      await pressKey(findList(), 'End')
      expect(await hear(carousel), `the ${time} time`).toBe('Termin 5 von 5: Fest 5')
    }
  })

  it('count once while people hold them', async () => {
    await openCarousel()
    await pressKey(findList(), 'ArrowRight')
    expect(await pressKey(findList(), 'ArrowRight', { repeat: true })).toBe(false)
    expect(readFront()).toBe(1)
  })

  it.each([{ altKey: true }, { ctrlKey: true }, { metaKey: true }])(
    'stay those of the browser together with another key: %o',
    async (otherKey) => {
      await openCarousel()
      expect(await pressKey(findList(), 'ArrowRight', otherKey)).toBe(true)
      expect(readFront()).toBe(0)
    },
  )

  it('stay those of the browser on everything in the list, and so do all other keys', async () => {
    const carousel = await openCarousel(EVENTS)
    expect(await pressKey(carousel.get('a').element, 'End')).toBe(true)
    expect(await pressKey(findList(), 'ArrowDown')).toBe(true)
    expect(readFront()).toBe(0)
  })

  it('do nothing if another script has answered them already', async () => {
    await openCarousel()
    findList().addEventListener('keydown', (event) => event.preventDefault(), { capture: true })
    await pressKey(findList(), 'ArrowRight')
    expect(readFront()).toBe(0)
  })
})
