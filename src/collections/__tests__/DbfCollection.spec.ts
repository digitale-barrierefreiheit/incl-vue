/**
 * Checks lists of entries: their HTML, as the manual prescribes it, and the warnings about entries that do not belong
 * into a list of their kind.
 *
 * @module
 */
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Attribute of an entry with a picture.
 */
const PICTURE = `:image="{ src: '/bild.svg', width: 1600, height: 900 }"`

/**
 * Writes an entry for a list.
 *
 * @param attributes - Attributes of the entry.
 * @returns The template of the entry.
 */
function writeEntry(attributes = ''): string {
  return `
    <DbfCollectionItem to="/eintrag" :heading-level="2" ${attributes}>
      <template #title>Titel</template>
    </DbfCollectionItem>`
}

afterEach(() => {
  document.documentElement.removeAttribute('lang')
})

describe('DbfCollection', () => {
  it('shows a picture, a sentence and facts with every entry', () => {
    expect(
      renderExample(`
        <DbfCollection type="pictures">
          <DbfCollectionItem
            to="/beitraege/overlay-tools"
            :heading-level="2"
            :image="{ src: '/pictures/drawings/website-check.svg', width: 1600, height: 900 }">
            <template #title>Overlay-Tools sind keine Lösung</template>
            Sie wirken auf den ersten Blick hilfreich.
            <template #facts>
              <li><time datetime="2026-12-12">12. Dezember 2026</time></li>
              <li>Technik</li>
            </template>
          </DbfCollectionItem>
        </DbfCollection>`),
    ).toBe(
      canonicalize(`
        <ul class="collection collection-with-pictures" role="list">
          <li class="collection-item">
            <h2 class="collection-title">
              <a href="/beitraege/overlay-tools" data-followed-by="space">Overlay-Tools sind keine Lösung</a>
            </h2>
            <p>Sie wirken auf den ersten Blick hilfreich.</p>
            <ul class="facts" role="list">
              <li><time datetime="2026-12-12">12. Dezember 2026</time></li>
              <li>Technik</li>
            </ul>
            <img
              class="collection-picture"
              src="/pictures/drawings/website-check.svg"
              alt=""
              width="1600"
              height="900">
          </li>
        </ul>`),
    )
  })

  it('shows the day of every entry as a large number, and says it to screen readers as one date', () => {
    expect(
      renderExample(`
        <DbfCollection type="date">
          <DbfCollectionItem
            to="/termine/offenes-treffen"
            :heading-level="3"
            date="2027-04-24T10:00+02:00">
            <template #title>Offenes Treffen</template>
            Lern den Verein kennen und bring deine Fragen mit.
          </DbfCollectionItem>
        </DbfCollection>`),
    ).toBe(
      canonicalize(`
        <ul class="collection collection-by-date" role="list">
          <li class="collection-item">
            <h3 class="collection-title">
              <a href="/termine/offenes-treffen" data-followed-by="space">Offenes Treffen</a>
            </h3>
            <p class="collection-date">
              <time class="calendar-day" datetime="2027-04-24T10:00+02:00">
                <span class="visually-hidden">Samstag, 24. April</span>
                <span class="calendar-number" aria-hidden="true">24.</span>
                <span class="calendar-month" aria-hidden="true">April</span>
                <span class="calendar-weekday" aria-hidden="true">Samstag</span>
              </time>
            </p>
            <p>Lern den Verein kennen und bring deine Fragen mit.</p>
          </li>
        </ul>`),
    )
  })

  it('needs neither pictures nor dates, and its first entry can be large', () => {
    const example = mountExample(`<DbfCollection>${writeEntry('large')}</DbfCollection>`)
    expect(example.get('ul').classes()).toEqual(['collection'])
    expect(example.get('li').classes()).toEqual(['collection-item', 'collection-item-large'])
    expect(example.find('p, img, .facts').exists()).toBe(false)
  })

  it.each(['', ':image="undefined"'])(
    'warns if an entry has no picture among others with one',
    (none) => {
      mountExample(
        `<DbfCollection type="pictures">${writeEntry(PICTURE)}${writeEntry(none)}</DbfCollection>`,
      )
      expectWarning('Every entry of a collection with pictures needs an `image`.')
    },
  )

  it('warns if an entry has no date among others with one', () => {
    mountExample(
      `<DbfCollection type="date">${writeEntry('date="2027-04-24"')}${writeEntry()}</DbfCollection>`,
    )
    expectWarning('Every entry of a collection by date needs a `date`.')
  })

  it('warns if another entry than the first one is large', () => {
    mountExample(
      `<DbfCollection type="pictures">${writeEntry(PICTURE)}${writeEntry(`large ${PICTURE}`)}</DbfCollection>`,
    )
    expectWarning('Only the first entry of a collection can be `large`.')
  })
})

describe('DbfCollectionItem', () => {
  it('says that its destination opens only after signing in', () => {
    const example = mountExample(writeEntry('sign-in-required'))
    expect(example.get('.collection-title > a').text()).toBe('Titel (Anmeldung nötig)')
  })

  it('leaves a space between the parts of the day, which stand in one line in a narrow list', () => {
    const example = mountExample(writeEntry('date="2027-04-24"'))
    const words = example.get('time').text().split(/\s+/)
    expect(words).toEqual(['Samstag,', '24.', 'April', '24.', 'April', 'Samstag'])
  })

  it('writes the day in the language of the page', async () => {
    document.documentElement.lang = 'en'
    const example = mountExample(writeEntry('date="2027-04-24"'))
    await nextTick()
    expect(example.get('.calendar-weekday').text()).toBe('Saturday')
  })

  it('warns about a date that nobody can read', () => {
    const example = mountExample(writeEntry('date="24.4.2027"'))
    expect(example.find('time').exists()).toBe(false)
    expectWarning('The `date` of an entry begins with year, month and day, such as 2027-04-24.')
  })
})
