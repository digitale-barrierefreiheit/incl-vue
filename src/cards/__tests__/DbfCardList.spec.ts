/**
 * Checks lists of cards: their HTML, as the manual prescribes it, and the warnings about cards that do
 * not belong together.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

/**
 * Attribute of a card with a picture.
 */
const PICTURE = `:image="{ src: '/bild.svg', width: 1600, height: 900 }"`

/**
 * Writes a card for a list.
 *
 * @param attributes - Attributes of the card.
 * @returns The template of the card.
 */
function writeCard(attributes = ''): string {
  return `
    <DbfCard :heading-level="3" ${attributes}>
      <template #title>Titel</template>
      Text
    </DbfCard>`
}

describe('DbfCardList', () => {
  it('leads to other pages with the only link of every card', () => {
    expect(
      renderExample(`
        <DbfCardList>
          <DbfCard to="/kb/overlay-tools" :heading-level="3">
            <template #title>Overlay-Tools sind keine Lösung</template>
            <p>Sie schaffen keine echte Barrierefreiheit.</p>
          </DbfCard>
          <DbfCard to="/kb/accessibility-providers" :heading-level="3">
            <template #title>Anbietervergleich</template>
            <p>Wir haben nachgefragt.</p>
          </DbfCard>
        </DbfCardList>`),
    ).toBe(
      canonicalize(`
        <ul class="card-list" role="list">
          <li class="card card-raised">
            <h3 class="card-title"><a href="/kb/overlay-tools" data-followed-by="space">Overlay-Tools sind keine Lösung</a></h3>
            <p>Sie schaffen keine echte Barrierefreiheit.</p>
          </li>
          <li class="card card-raised">
            <h3 class="card-title"><a href="/kb/accessibility-providers" data-followed-by="space">Anbietervergleich</a></h3>
            <p>Wir haben nachgefragt.</p>
          </li>
        </ul>`),
    )
  })

  it('joins cards with emphasis to one surface', () => {
    expect(
      renderExample(`
        <DbfCardList joined>
          <DbfCard emphasis :heading-level="2">
            <template #title>Aufklären</template>
            Wir schaffen Bewusstsein.
          </DbfCard>
          <DbfCard emphasis :heading-level="2">
            <template #title>Vernetzen</template>
            Wir bringen Menschen zusammen.
          </DbfCard>
        </DbfCardList>`),
    ).toBe(
      canonicalize(`
        <ul class="card-list card-list-joined" role="list">
          <li class="card card-emphasis">
            <h2 class="card-title">Aufklären</h2>
            <p> Wir schaffen Bewusstsein. </p>
          </li>
          <li class="card card-emphasis">
            <h2 class="card-title">Vernetzen</h2>
            <p> Wir bringen Menschen zusammen. </p>
          </li>
        </ul>`),
    )
  })

  it.each([1, 7])('warns about %i cards', (count) => {
    mountExample(`<DbfCardList>${writeCard().repeat(count)}</DbfCardList>`)
    expectWarning('A card list holds two to six cards.')
  })

  it('warns about cards that differ in their emphasis', () => {
    mountExample(`<DbfCardList>${writeCard('emphasis')}${writeCard()}</DbfCardList>`)
    expectWarning('Either every card of a list has `emphasis` or none.')
  })

  it('warns if only some cards lead anywhere', () => {
    mountExample(`<DbfCardList>${writeCard('to="/kb"')}${writeCard()}</DbfCardList>`)
    expectWarning('Either every card of a list has a `to` or none.')
  })

  it('warns if only some cards have a picture', () => {
    mountExample(`<DbfCardList>${writeCard(PICTURE)}${writeCard()}</DbfCardList>`)
    expectWarning('Either every card of a list has an `image` or none.')
  })

  it('warns about joined cards without emphasis', () => {
    mountExample(`<DbfCardList joined>${writeCard()}${writeCard()}</DbfCardList>`)
    expectWarning('Only cards with `emphasis` can be `joined`.')
  })
})

describe('DbfCard', () => {
  it('says that its destination is another website that people sign in to', () => {
    const example = mountExample(writeCard('to="https://example.org" sign-in-required'))
    const link = example.get('.card-title > a')
    expect(link.text()).toBe('Titel (externer Link, Anmeldung nötig)')
    expect(link.classes()).toEqual(['link-external', 'link-protected'])
  })

  it('leads nowhere with emphasis', () => {
    const example = mountExample(writeCard('emphasis to="/kb"'))
    expect(example.find('a').exists()).toBe(false)
  })

  it('shows a picture without words above its title, and facts below its text', () => {
    expect(
      renderExample(`
        <DbfCard
          to="/beitraege/overlay-tools"
          :heading-level="3"
          :image="{ src: '/bilder/website-pruefen.svg', width: 1600, height: 900 }">
          <template #title>Overlay-Tools sind keine Lösung</template>
          <p>Sie schaffen keine echte Barrierefreiheit.</p>
          <template #facts>
            <li><time datetime="2026-12-12">12. Dezember 2026</time></li>
            <li>Technik</li>
          </template>
        </DbfCard>`),
    ).toBe(
      canonicalize(`
        <li class="card card-raised">
          <img
            class="card-picture"
            src="/bilder/website-pruefen.svg"
            alt=""
            width="1600"
            height="900">
          <h3 class="card-title">
            <a href="/beitraege/overlay-tools" data-followed-by="space">Overlay-Tools sind keine Lösung</a>
          </h3>
          <p>Sie schaffen keine echte Barrierefreiheit.</p>
          <ul class="facts" role="list">
            <li><time datetime="2026-12-12">12. Dezember 2026</time></li>
            <li>Technik</li>
          </ul>
        </li>`),
    )
  })

  it('has no picture with emphasis', () => {
    expect(
      mountExample(writeCard(`emphasis ${PICTURE}`))
        .find('img')
        .exists(),
    ).toBe(false)
  })
})
