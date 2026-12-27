/**
 * Checks the carousel: its HTML with arrows, with words and with cards, as the manual prescribes it, before and after
 * the scripts have arrived.
 *
 * @module
 */
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Drawings of the sample with arrows and dots.
 */
const DRAWINGS = [
  { src: 'round-table.svg', alt: 'Acht Menschen an einem runden Tisch' },
  { src: 'calendar.svg', alt: 'Eine Hand zeigt auf einen Tag im Kalender' },
  { src: 'reading-aloud.svg', alt: 'Ein Smartphone liest einen Text vor' },
]

/**
 * Sample of the manual with arrows and dots.
 */
const PICTURES = `
  <DbfCarousel
    label="Zeichnungen für unsere Website"
    item-label="Zeichnung"
    previous-label="Vorige Zeichnung"
    next-label="Nächste Zeichnung">
    <DbfCarouselItem
      v-for="drawing in drawings"
      :key="drawing.src">
      <img
        :src="drawing.src"
        :alt="drawing.alt"
        width="1600"
        height="900">
    </DbfCarouselItem>
  </DbfCarousel>`

/**
 * HTML that the manual prescribes for it, together with what the script for websites without Vue adds.
 */
const PICTURES_HTML = `
  <div
    class="carousel"
    role="group"
    aria-label="Zeichnungen für unsere Website"
    data-item-label="Zeichnung"
    style="--dbf-carousel-format: ${16 / 9};">
    <ul class="carousel-list" role="list" tabindex="0">
      <li class="carousel-item">
        <img
          src="round-table.svg"
          alt="Acht Menschen an einem runden Tisch"
          width="1600"
          height="900">
      </li>
      <li class="carousel-item">
        <img
          src="calendar.svg"
          alt="Eine Hand zeigt auf einen Tag im Kalender"
          width="1600"
          height="900">
      </li>
      <li class="carousel-item">
        <img
          src="reading-aloud.svg"
          alt="Ein Smartphone liest einen Text vor"
          width="1600"
          height="900"
          loading="lazy">
      </li>
    </ul>
    <div class="carousel-controls">
      <button
        type="button"
        class="button-secondary button-icon-only"
        aria-disabled="true"
        aria-describedby="zahl">
        <span class="icon icon-back" aria-hidden="true"></span>
        <span class="visually-hidden">Vorige Zeichnung</span>
      </button>
      <div class="carousel-dots" aria-hidden="true">
        <span data-in-view=""></span>
        <span></span>
        <span></span>
      </div>
      <button
        type="button"
        class="button-secondary button-icon-only">
        <span class="icon icon-forward" aria-hidden="true"></span>
        <span class="visually-hidden">Nächste Zeichnung</span>
      </button>
    </div>
    <p class="carousel-count visually-hidden" id="zahl">Zeichnung 1 von 3</p>
    <p class="visually-hidden" role="status"></p>
  </div>`

/**
 * Writes a carousel with pictures.
 *
 * @param count - Number of the pictures.
 * @param attributes - Attributes of the carousel.
 * @returns The template of the carousel.
 */
function writePictures(count: number, attributes = ''): string {
  return `
    <DbfCarousel label="Fotos" ${attributes}>
      <DbfCarouselItem v-for="number in ${count}" :key="number">
        <img :src="number + '.jpg'" :alt="'Foto ' + number" width="1600" height="900">
      </DbfCarouselItem>
    </DbfCarousel>`
}

/**
 * Writes a carousel with cards.
 *
 * @param cards - Attributes of every card.
 * @param attributes - Attributes of the carousel.
 * @returns The template of the carousel.
 */
function writeCards(cards: string[], attributes = ''): string {
  const templates = cards.map(
    (card) => `<DbfCard :heading-level="3" ${card}><template #title>Titel</template>Text</DbfCard>`,
  )
  return `<DbfCarousel label="Termine" ${attributes}>${templates.join('')}</DbfCarousel>`
}

describe('DbfCarousel', () => {
  it('leads through pictures with two arrows and shows a dot for each of them', () => {
    expect(renderExample(PICTURES, { drawings: DRAWINGS })).toBe(canonicalize(PICTURES_HTML))
  })

  it('comes from the server with everything that people need', async () => {
    const { container } = await openServerPage(PICTURES, { drawings: DRAWINGS })
    const html = container.innerHTML.replace('format:', 'format: ')
    expect(canonicalize(html)).toBe(canonicalize(PICTURES_HTML))
  })

  it('says as soon as its scripts have arrived, or its buttons would stay invisible', async () => {
    const { container, start } = await openServerPage(PICTURES, { drawings: DRAWINGS })
    const carousel = container.querySelector('.carousel')!
    expect(carousel.hasAttribute('data-has-script')).toBe(false)
    start()
    await flushPromises()
    expect(carousel.getAttribute('data-has-script')).toBe('')
  })

  it('has buttons with words beside the number, and captions below its pictures', () => {
    const slides = [
      { src: 'folie-1.png', title: 'Inklusion beginnt online' },
      {
        src: 'folie-2.png',
        title: 'Zu blasse Schrift können viele nicht lesen',
        caption: 'Zu blasse Schrift ist der häufigste Fehler auf Startseiten.',
      },
      { src: 'folie-3.png', title: 'Ein guter Link sagt, wohin er führt' },
    ]
    const html = renderExample(
      `
        <DbfCarousel
          label="Folien des Vortrags"
          words
          item-label="Folie"
          previous-label="Vorige Folie"
          next-label="Nächste Folie">
          <DbfCarouselItem
            v-for="slide in slides"
            :key="slide.src"
            :caption="slide.caption">
            <img
              :src="slide.src"
              :alt="slide.title"
              width="1280"
              height="720">
          </DbfCarouselItem>
        </DbfCarousel>`,
      { slides },
    )
    expect(html).toBe(
      canonicalize(`
        <div
          class="carousel carousel-with-words"
          role="group"
          aria-label="Folien des Vortrags"
          data-item-label="Folie"
          style="--dbf-carousel-format: ${16 / 9};">
          <ul class="carousel-list" role="list" tabindex="0">
            <li class="carousel-item">
              <img
                src="folie-1.png"
                alt="Inklusion beginnt online"
                width="1280"
                height="720">
            </li>
            <li class="carousel-item">
              <figure>
                <img
                  src="folie-2.png"
                  alt="Zu blasse Schrift können viele nicht lesen"
                  width="1280"
                  height="720">
                <figcaption>Zu blasse Schrift ist der häufigste Fehler auf Startseiten.</figcaption>
              </figure>
            </li>
            <li class="carousel-item">
              <img
                src="folie-3.png"
                alt="Ein guter Link sagt, wohin er führt"
                width="1280"
                height="720"
                loading="lazy">
            </li>
          </ul>
          <div class="carousel-controls">
            <div class="carousel-buttons">
              <button
                type="button"
                class="button-secondary button-backward"
                aria-disabled="true"
                aria-describedby="folien-zahl">Vorige Folie</button>
              <button type="button" class="button-secondary">Nächste Folie</button>
            </div>
            <p class="carousel-count" id="folien-zahl">Folie 1 von 3</p>
          </div>
          <p class="visually-hidden" role="status"></p>
        </div>`),
    )
  })

  it('shows cards, each of which is an item of its list', () => {
    const events = [
      {
        path: '/termine/kochkurs',
        title: 'Kochkurs für alle',
        text: 'Wir kochen zusammen, auch mit wenig Erfahrung.',
        date: 'Freitag, 9. April, 18 Uhr',
      },
      { path: '/termine/radtour', title: 'Radtour', text: 'Auch mit Tandem.', date: '1. Mai' },
      { path: '/termine/chor', title: 'Chor', text: 'Alle können singen.', date: '7. Mai' },
    ]
    const example = mountExample(
      `
        <DbfCarousel
          label="Termine"
          item-label="Termin"
          previous-label="Voriger Termin"
          next-label="Nächster Termin">
          <DbfCard
            v-for="event in events"
            :key="event.path"
            :to="event.path"
            :heading-level="3">
            <template #title>{{ event.title }}</template>
            <p>{{ event.text }}</p>
            <p>{{ event.date }}</p>
          </DbfCard>
        </DbfCarousel>`,
      { events },
    )
    expect(example.get('.carousel').attributes('style')).toBeUndefined()
    expect(example.findAll('li')).toHaveLength(3)
    const html = canonicalize(example.get('li').element.outerHTML)
    expect(html.replace(' data-followed-by="space"', '')).toBe(
      canonicalize(`
        <li class="carousel-item card card-raised">
          <h3 class="card-title">
            <a href="/termine/kochkurs">Kochkurs für alle</a>
          </h3>
          <p>Wir kochen zusammen, auch mit wenig Erfahrung.</p>
          <p>Freitag, 9. April, 18 Uhr</p>
        </li>`),
    )
  })

  it('speaks of pictures if the app does not say what people look at', () => {
    const carousel = mountExample(writePictures(3))
    expect(carousel.findAll('button').map((button) => button.text())).toEqual([
      'Voriges Bild',
      'Nächstes Bild',
    ])
    expect(carousel.get('.carousel-count').text()).toBe('Bild 1 von 3')
  })

  it('puts its arrows beside the pictures if the app wants it, unless its buttons have words', () => {
    const beside = mountExample(writePictures(3, 'arrows-beside'))
    expect(beside.get('.carousel').classes()).toEqual(['carousel', 'carousel-arrows-beside'])
    const withWords = mountExample(writePictures(3, 'arrows-beside words'))
    expect(withWords.get('.carousel').classes()).toEqual(['carousel', 'carousel-with-words'])
  })

  it.each([
    [2, ''],
    [8, ''],
    [2, 'words'],
  ])('warns about %i pictures: %s', (count, attributes) => {
    mountExample(writePictures(count, attributes))
    expectWarning('A carousel holds three to seven items.')
  })

  it('holds more than seven pictures if its buttons have words', () => {
    expect(mountExample(writePictures(13, 'words')).findAll('li')).toHaveLength(13)
  })

  it('warns about more than seven cards, also beside buttons with words', () => {
    mountExample(writeCards(Array<string>(8).fill(''), 'words'))
    expectWarning('A carousel holds three to seven items.')
  })

  it('warns about cards with emphasis', () => {
    mountExample(writeCards(['', 'emphasis', '']))
    expectWarning('A carousel holds only cards without `emphasis`.')
  })

  it('warns if only some of its cards lead anywhere', () => {
    mountExample(writeCards(['to="/kochkurs"', '', 'to="/chor"']))
    expectWarning('Either every card of a carousel has a `to` or none.')
  })
})
