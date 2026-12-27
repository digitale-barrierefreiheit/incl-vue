/**
 * Checks the pictures of a carousel: their captions, and which of them the browser loads later.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Writes a carousel with three pictures.
 *
 * @param third - Template of the last one.
 * @returns The template of the carousel.
 */
function writeCarousel(third: string): string {
  return `
    <DbfCarousel label="Fotos">
      <DbfCarouselItem v-for="number in 2" :key="number">
        <img src="1.jpg" alt="Ein Fest" width="4" height="3">
      </DbfCarouselItem>
      ${third}
    </DbfCarousel>`
}

describe('DbfCarouselItem', () => {
  it('takes a caption with a link instead of plain words', () => {
    const carousel = mountExample(
      writeCarousel(`
        <DbfCarouselItem caption="Beim Fest">
          <img src="3.jpg" alt="Ein Chor" width="4" height="3">
          <template #caption>Beim <a href="/fest">Fest</a></template>
        </DbfCarouselItem>`),
    )
    expect(carousel.get('figcaption').element.innerHTML).toBe('Beim <a href="/fest">Fest</a>')
  })

  it('gives its own attributes to the item', () => {
    const carousel = mountExample(
      writeCarousel(`
        <DbfCarouselItem id="chor" class="stack">
          <img src="3.jpg" alt="Ein Chor" width="4" height="3">
        </DbfCarouselItem>`),
    )
    expect(carousel.get('#chor').element.matches('li.carousel-item.stack')).toBe(true)
  })

  it('lets the browser load a picture later that people do not see at the start', async () => {
    const { container } = await openServerPage(`
      <DbfCarousel label="Fotos">
        <DbfCarouselItem v-for="number in 5" :key="number">
          <img src="1.jpg" alt="Ein Fest" width="4" height="3">
        </DbfCarouselItem>
      </DbfCarousel>`)
    const pictures = [...container.querySelectorAll('img')]
    expect(pictures.map((picture) => picture.getAttribute('loading'))).toEqual([
      null,
      null,
      'lazy',
      'lazy',
      'lazy',
    ])
  })

  it('leaves that to the app if it has said itself how a picture loads', () => {
    const carousel = mountExample(
      writeCarousel(`
        <DbfCarouselItem>
          <img src="3.jpg" alt="Ein Chor" width="4" height="3" loading="eager">
        </DbfCarouselItem>`),
    )
    expect(carousel.get('li:last-child img').attributes('loading')).toBe('eager')
  })

  it('also lets a component of the app load its picture later', () => {
    const carousel = mountExample(
      writeCarousel('<DbfCarouselItem><component :is="Photo" /></DbfCarouselItem>'),
      { Photo: { template: '<img src="3.jpg" alt="Ein Chor" width="4" height="3">' } },
    )
    expect(carousel.get('li:last-child img').attributes('loading')).toBe('lazy')
  })

  it.each([
    'width="4" height="3"',
    'alt="" width="4" height="3"',
    'alt="Ein Chor" height="3"',
    'alt="Ein Chor" width="4"',
  ])('warns about a picture that lacks something: <img %s>', (attributes) => {
    mountExample(
      writeCarousel(`<DbfCarouselItem><img src="3.jpg" ${attributes}></DbfCarouselItem>`),
    )
    expectWarning('A picture in a carousel needs an `alt`, a `width` and a `height`.')
  })
})
