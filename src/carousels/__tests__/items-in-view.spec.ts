/**
 * Checks that dots and number follow whoever moves the list of a carousel by hand, and that people keep what they look
 * at when the list or its content changes.
 *
 * @module
 */
import { flushPromises, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ref, type Ref } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'
import {
  changeRoom,
  countWatchers,
  findList,
  letPass,
  readFront,
  swipeTo,
  useDrawnList,
} from './drawn-list.ts'

/**
 * Carousel with a card for each of the numbers that an app knows.
 */
const CARDS = `
  <DbfCarousel label="Termine" item-label="Termin">
    <DbfCard v-for="number in numbers" :key="number" to="/termin" :heading-level="3">
      <template #title>Termin {{ number }}</template>
      Text
    </DbfCard>
  </DbfCarousel>`

/**
 * Shows a carousel as soon as its scripts have arrived.
 *
 * @param numbers - Numbers of its cards.
 * @returns The mounted example.
 */
async function openCarousel(numbers: Ref<number[]> = ref([1, 2, 3, 4, 5])): Promise<VueWrapper> {
  const carousel = mountExample(CARDS, { numbers })
  await flushPromises()
  return carousel
}

/**
 * Reads the number of the items in view.
 *
 * @returns The words.
 */
function readNumber(): string {
  return document.querySelector('.carousel-count')!.textContent!
}

/**
 * Presses the button that leads on.
 */
async function goOn(): Promise<void> {
  document.querySelector<HTMLElement>('.carousel-controls button:last-child')!.click()
  await flushPromises()
}

/**
 * Presses the button several times and waits until the list has come to rest.
 *
 * @param steps - How often.
 */
async function goFar(steps: number): Promise<void> {
  for (let step = 1; step <= steps; step += 1) await goOn()
  await letPass(1000)
}

describe('a list that people move by hand', () => {
  useDrawnList()

  it('lets dots and number follow at once, and says nothing', async () => {
    const carousel = await openCarousel()
    await swipeTo(2.6)
    expect(readNumber()).toBe('Termin 4 von 5')
    expect(carousel.findAll('[data-in-view]')).toHaveLength(1)
    await letPass(5000)
    expect(carousel.get('[role="status"]').text()).toBe('')
  })

  it('does not count beyond its end, to which Safari lets a finger pull it', async () => {
    await openCarousel()
    await changeRoom(700, 2)
    await swipeTo(4.4)
    expect(readNumber()).toBe('4 bis 5 von 5')
  })

  it('has one card in view also where none has room as a whole', async () => {
    const carousel = await openCarousel()
    await changeRoom(400, 0.9)
    expect(carousel.findAll('[data-in-view]')).toHaveLength(1)
  })

  it('keeps the number of the item to which a button leads while it glides there', async () => {
    await openCarousel()
    await goOn()
    await swipeTo(0.2)
    expect(readNumber()).toBe('Termin 2 von 5')
    await swipeTo(1)
    expect(readNumber()).toBe('Termin 2 von 5')
  })

  it('counts anew once it has rested for a moment, because someone may have taken over', async () => {
    await openCarousel()
    await goOn()
    await swipeTo(3)
    expect(readNumber()).toBe('Termin 2 von 5')
    await letPass(200)
    expect(readNumber()).toBe('Termin 4 von 5')
  })

  it('counts anew after a key that has moved nothing', async () => {
    await openCarousel()
    findList().dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }))
    await letPass(1000)
    await swipeTo(2)
    expect(readNumber()).toBe('Termin 3 von 5')
  })

  it('keeps the place that it had before its scripts have arrived', async () => {
    const { container, start } = await openServerPage(CARDS, { numbers: [1, 2, 3, 4, 5] })
    container.querySelector('.carousel-list')!.scrollLeft = 2 * 410
    start()
    await flushPromises()
    expect(readNumber()).toBe('Termin 3 von 5')
  })
})

describe('a list that gets another width', () => {
  useDrawnList({ width: 700, items: 2 })

  it('keeps its first card in front', async () => {
    await openCarousel()
    await goFar(2)
    expect(readNumber()).toBe('3 bis 4 von 5')
    await changeRoom(400)
    expect(findList().scrollTo).toHaveBeenLastCalledWith({ left: 820, behavior: 'instant' })
    expect(readFront()).toBe(2)
    expect(readNumber()).toBe('Termin 3 von 5')
    await changeRoom(700, 2)
    expect(readFront()).toBe(2)
    expect(readNumber()).toBe('3 bis 4 von 5')
  })

  it('shows its last cards if more of them have room than follow', async () => {
    await openCarousel()
    await goFar(3)
    await changeRoom(1000, 3)
    expect(readFront()).toBe(2)
    expect(readNumber()).toBe('3 bis 5 von 5')
  })

  it('keeps a card in view that has the focus', async () => {
    const carousel = await openCarousel()
    await goFar(2)
    carousel.findAll('a')[3]!.element.focus()
    await changeRoom(400)
    expect(readFront()).toBe(3)
  })

  it('leaves a card out of view that has the focus there', async () => {
    const carousel = await openCarousel()
    carousel.findAll('a')[4]!.element.focus()
    await changeRoom(400)
    expect(readFront()).toBe(0)
  })

  it('takes no notice of where the browser moves it in that moment', async () => {
    await openCarousel()
    await goFar(1)
    await changeRoom(400, 1, () => {
      findList().scrollLeft = 0
      findList().dispatchEvent(new Event('scroll'))
    })
    expect(readFront()).toBe(1)
    expect(readNumber()).toBe('Termin 2 von 5')
  })

  it('takes no notice either if it comes to rest in that moment', async () => {
    await openCarousel()
    await goFar(1)
    await swipeTo(1)
    await changeRoom(400, 1, () => {
      findList().scrollLeft = 0
      void letPass(200)
    })
    expect(readNumber()).toBe('Termin 2 von 5')
  })

  it('stays as the server has sent it until somebody sees it', async () => {
    await changeRoom(0)
    await openCarousel()
    expect(readNumber()).toBe('Termin 1 von 5')
    await changeRoom(700, 2)
    expect(readNumber()).toBe('1 bis 2 von 5')
  })

  it('keeps its place while nobody sees it, such as in a closed section of Tabs', async () => {
    await openCarousel()
    await goFar(2)
    await changeRoom(0)
    expect(readNumber()).toBe('3 bis 4 von 5')
    await changeRoom(700, 2, () => {
      findList().scrollLeft = 0
    })
    expect(readFront()).toBe(2)
  })

  it('is no stop of the Tab key as long as all cards are in view', async () => {
    await openCarousel(ref([1, 2, 3]))
    expect(findList().tabIndex).toBe(0)
    await changeRoom(1000, 3)
    expect(findList().tabIndex).toBe(-1)
    await changeRoom(400)
    expect(findList().tabIndex).toBe(0)
  })
})

describe('a list that gets another content', () => {
  useDrawnList()

  it('counts cards that arrive later', async () => {
    const numbers = ref<number[]>([])
    await openCarousel(numbers)
    expectWarning('A carousel holds three to seven items.')
    numbers.value = [1, 2, 3, 4]
    await flushPromises()
    expect(readNumber()).toBe('Termin 1 von 4')
    await goOn()
    expect(readNumber()).toBe('Termin 2 von 4')
  })

  it('leads nowhere while it is empty', async () => {
    await openCarousel(ref([]))
    expectWarning('A carousel holds three to seven items.')
    await goOn()
    await letPass(1000)
    expect(document.querySelectorAll('[aria-disabled="true"]')).toHaveLength(2)
  })

  it('keeps the card in front that people look at', async () => {
    const numbers = ref([1, 2, 3, 4, 5])
    await openCarousel(numbers)
    await goFar(2)
    numbers.value = [0, 1, 2, 3, 4, 5]
    await flushPromises()
    expect(readNumber()).toBe('Termin 4 von 6')
    expect(readFront()).toBe(3)
  })

  it('shows the last card if the one in front is gone and none follows', async () => {
    const numbers = ref([1, 2, 3, 4, 5])
    await openCarousel(numbers)
    await goFar(4)
    numbers.value = [1, 2, 3]
    await flushPromises()
    expect(readNumber()).toBe('Termin 3 von 3')
    expect(readFront()).toBe(2)
  })
})

describe('a carousel that leaves the page', () => {
  useDrawnList()

  it('watches nothing any more', async () => {
    const carousel = await openCarousel()
    expect(countWatchers()).toBe(1)
    await goOn()
    carousel.unmount()
    expect(countWatchers()).toBe(0)
    await letPass(5000)
  })
})
