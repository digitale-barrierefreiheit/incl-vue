/**
 * Checks the breadcrumbs: their HTML, as the manual prescribes it.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { canonicalize, mountExample, renderExample } from '../../__tests__/examples.ts'
import { expectWarning } from '../../__tests__/warnings.ts'

describe('DbfBreadcrumbs', () => {
  it('show the way from the home page to the current page', () => {
    const html = renderExample(`
      <DbfBreadcrumbs
        :steps="[
          { text: 'Startseite', to: '/' },
          { text: 'Wissenswertes', to: '/kb' },
        ]"
        current-page="Overlay-Tools" />`)
    expect(html.replaceAll(' data-followed-by="space"', '')).toBe(
      canonicalize(`
        <nav class="breadcrumbs" aria-label="Du bist hier">
          <ol class="breadcrumbs-list">
            <li><a href="/">Startseite</a></li>
            <li><a href="/kb">Wissenswertes</a></li>
            <li><span aria-current="page">Overlay-Tools</span></li>
          </ol>
        </nav>`),
    )
  })

  it('name the language of a page whose name is not German', () => {
    const breadcrumbs = mountExample(`
      <DbfBreadcrumbs
        label="Weg"
        :steps="[{ text: 'Knowledge base', to: '/kb', lang: 'en' }]"
        current-page="Nicht zu sehen">
        <template #currentPage><span lang="en">Overlay tools</span></template>
      </DbfBreadcrumbs>`)
    expect(breadcrumbs.get('nav').attributes('aria-label')).toBe('Weg')
    expect(breadcrumbs.get('a').attributes('lang')).toBe('en')
    expect(breadcrumbs.get('[aria-current]').html({ raw: true })).toBe(
      '<span aria-current="page"><span lang="en">Overlay tools</span></span>',
    )
  })

  it('warn if nobody learns which page this is', () => {
    mountExample('<DbfBreadcrumbs :steps="[]" />')
    expectWarning('Breadcrumbs need a `currentPage`')
  })
})
