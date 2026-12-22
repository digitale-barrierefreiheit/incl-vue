/**
 * Checks the list of links.
 *
 * @module
 */
import { expect, it } from 'vitest'
import { canonicalize, renderExample } from '../../__tests__/examples.ts'

it('lists links that stand on their own', () => {
  expect(
    renderExample(`
      <DbfLinkList>
        <li><a href="/marke/farben">Farben</a></li>
        <li><a href="/marke/typografie">Typografie</a></li>
      </DbfLinkList>`),
  ).toBe(
    canonicalize(`
      <ul class="link-list">
        <li><a href="/marke/farben">Farben</a></li>
        <li><a href="/marke/typografie">Typografie</a></li>
      </ul>`),
  )
})
