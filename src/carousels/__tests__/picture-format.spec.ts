/**
 * Checks from which pictures a carousel takes the format that all of them get.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'

/**
 * Component of an app that shows a photo. Its size stands in no attribute of its own.
 */
const Photo = { template: '<img src="foto.jpg" alt="Ein Fest" width="2000" height="1000">' }

/**
 * Component of an app that puts a photo into a carousel.
 */
const PhotoItem = {
  components: { Photo },
  template: '<DbfCarouselItem><Photo /></DbfCarouselItem>',
}

/**
 * Reads the format that a carousel gives to its pictures.
 *
 * @returns Width divided by height, or an empty text without a format.
 */
function readFormat(): string {
  const carousel = document.querySelector<HTMLElement>('.carousel')!
  return carousel.style.getPropertyValue('--dbf-carousel-format')
}

describe('the format of the pictures in a carousel', () => {
  it('is that of the widest one, already before the scripts have arrived', async () => {
    await openServerPage(`
      <DbfCarousel label="Fotos">
        <DbfCarouselItem><img src="1.jpg" alt="Tor" width="900" height="1600"></DbfCarouselItem>
        <DbfCarouselItem><img src="2.jpg" alt="Fest" :width="1200" :height="800"></DbfCarouselItem>
        <DbfCarouselItem><img src="3.jpg" alt="Chor" width="1000" height="1000"></DbfCarouselItem>
      </DbfCarousel>`)
    expect(readFormat()).toBe('1.5')
  })

  it('follows the pictures of the app', async () => {
    const width = ref(300)
    mountExample(
      `
        <DbfCarousel label="Fotos">
          <DbfCarouselItem v-for="number in 3" :key="number">
            <img src="1.jpg" alt="Ein Fest" :width="width" height="400">
          </DbfCarouselItem>
        </DbfCarousel>`,
      { width },
    )
    expect(readFormat()).toBe('0.75')
    width.value = 600
    await flushPromises()
    expect(readFormat()).toBe('1.5')
  })

  it.each([
    ['Photo', '<DbfCarouselItem><component :is="Photo" /></DbfCarouselItem>'],
    ['PhotoItem', '<component :is="PhotoItem" />'],
  ])('is known at the latest when the pictures are on the page: %s', async (_name, item) => {
    mountExample(`<DbfCarousel label="Fotos">${item.repeat(3)}</DbfCarousel>`, { Photo, PhotoItem })
    await flushPromises()
    expect(readFormat()).toBe('2')
  })

  it('is missing for cards, which have none', async () => {
    const card = `
      <DbfCard :heading-level="3">
        <template #title>Fest</template>
        <img src="1.jpg" alt="Ein Fest" width="300" height="400">
      </DbfCard>`
    mountExample(`<DbfCarousel label="Termine">${card.repeat(3)}</DbfCarousel>`)
    await flushPromises()
    expect(readFormat()).toBe('')
  })
})
