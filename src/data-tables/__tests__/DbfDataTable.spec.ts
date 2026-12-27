/**
 * Checks data tables: their HTML, as the manual prescribes it, and their variants.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { nextTick, ref } from 'vue'
import { canonicalize, mountExample } from '../../__tests__/examples.ts'
import { openServerPage } from '../../__tests__/server-pages.ts'
import { expectWarning } from '../../__tests__/warnings.ts'
import { CRITERIA } from './criteria.ts'
import { createSampleState, createTableState, mountTable, readRows, SAMPLE } from './tables.ts'

/**
 * Options of the dropdown that sorts the criteria, ordered by their level.
 */
const ORDER_OPTIONS = `
  <option value="kriterium-aufsteigend">Kriterium, aufsteigend</option>
  <option value="kriterium-absteigend">Kriterium, absteigend</option>
  <option value="stufe-aufsteigend" selected>Stufe, aufsteigend</option>
  <option value="stufe-absteigend">Stufe, absteigend</option>
  <option value="prinzip-aufsteigend">Prinzip, aufsteigend</option>
  <option value="prinzip-absteigend">Prinzip, absteigend</option>`

/**
 * Field and button with which people sort on a phone.
 */
const SORTING = `
  <div class="data-table-sorting">
    <div class="field">
      <label class="field-label" for="sortierung">Sortieren nach</label>
      <div class="field-dropdown">
        <select
          class="field-dropdown-control"
          id="sortierung"
          name="sortierung"
          aria-invalid="false"
          data-size="27">${ORDER_OPTIONS}</select>
      </div>
    </div>
    <button type="submit" class="button-secondary"><span>Sortieren</span></button>
  </div>`

/**
 * Writes the table itself, with two criteria that people can choose, ordered by their level.
 *
 * @param id - Beginning of all ids of the data table.
 * @returns The HTML.
 */
function writeRecords(id: string): string {
  return `
    <div
      class="table-scroll"
      role="region"
      aria-label="Erfolgskriterien der WCAG 2.2"
      tabindex="0">
      <table class="data-table-records" role="table">
        <caption class="visually-hidden">Erfolgskriterien der WCAG 2.2.<span
          class="data-table-sort-hint"> Die Buttons in der ersten Zeile sortieren die Tabelle.</span></caption>
        <thead role="rowgroup">
          <tr role="row">
            <th class="data-table-choice" scope="col" role="columnheader">
              <span class="visually-hidden">Auswahl</span>
            </th>
            <th scope="col" role="columnheader">
              <button type="submit" form="${id}-view" class="data-table-sort" name="sortierung" value="kriterium-aufsteigend">Kriterium</button>
            </th>
            <th scope="col" role="columnheader" aria-sort="ascending">
              <button type="submit" form="${id}-view" class="data-table-sort" name="sortierung" value="stufe-absteigend">Stufe</button>
            </th>
            <th scope="col" role="columnheader">
              <button type="submit" form="${id}-view" class="data-table-sort" name="sortierung" value="prinzip-aufsteigend">Prinzip</button>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row">
            <td class="data-table-choice" role="cell">
              <label class="field-choice">
                <input class="field-checkbox" type="checkbox" name="auswahl" value="2.4.3">
                <span class="visually-hidden">2.4.3 Fokus-Reihenfolge</span>
              </label>
            </td>
            <th scope="row" role="rowheader">2.4.3 Fokus-Reihenfolge</th>
            <td role="cell" data-label="Stufe">A</td>
            <td role="cell" data-label="Prinzip">Bedienbar</td>
          </tr>
          <tr role="row">
            <td class="data-table-choice" role="cell">
              <label class="field-choice">
                <input class="field-checkbox" type="checkbox" name="auswahl" value="2.4.7">
                <span class="visually-hidden">2.4.7 Fokus sichtbar</span>
              </label>
            </td>
            <th scope="row" role="rowheader">2.4.7 Fokus sichtbar</th>
            <td role="cell" data-label="Stufe">AA</td>
            <td role="cell" data-label="Prinzip">Bedienbar</td>
          </tr>
        </tbody>
      </table>
    </div>`
}

/**
 * Table of the manual that people can only sort.
 */
const COLORS = `
  <DbfDataTable
    v-model:order="order"
    caption="Farben und ihr Kontrast zu Weiß"
    :nouns="{ one: 'Farbe', many: 'Farben' }"
    :columns="columns"
    :records="colors">
    <template #cell="{ column, record }">
      <span v-if="column === 'hex'" class="identifier">{{ record.hex }}</span>
    </template>
  </DbfDataTable>`

/**
 * Two criteria that the app gives in another order than the table shows them.
 */
const TWO_CRITERIA = [CRITERIA[3]!, CRITERIA[0]!]

/**
 * Renders a page on the server and reads its HTML.
 *
 * @param template - Template of the page.
 * @param state - State of the app.
 * @returns The HTML in canonical form, and the beginning of all ids of the data table.
 */
async function renderOnServer(
  template: string,
  state: Record<string, unknown>,
): Promise<{
  /** HTML of the page. */
  html: string
  /** Beginning of the ids. */
  id: string
}> {
  const { container } = await openServerPage(template, state)
  const id = container.querySelector('form')!.id.replace(/-view$/, '')
  return { html: canonicalize(container.innerHTML), id }
}

describe('DbfDataTable', () => {
  it('comes from the server sorted, with filters, count and actions', async () => {
    const { html, id } = await renderOnServer(SAMPLE, createSampleState(TWO_CRITERIA))
    expect(html).toBe(
      canonicalize(`
        <div class="data-table">
          <form id="${id}-view" action="#${id}-count">
            <div class="data-table-filters">
              <div class="field">
                <label class="field-label" for="suche">Name oder Nummer</label>
                <input
                  class="field-input"
                  id="suche"
                  name="suche"
                  inputmode="text"
                  value="Fokus"
                  size="20"
                  aria-invalid="false">
              </div>
              <fieldset class="field-group">
                <legend class="field-legend">Stufe</legend>
                <div class="actions">
                  <label class="toggle-button">
                    <input class="toggle-button-control" type="checkbox" name="stufe" value="a" aria-invalid="false">
                    A
                  </label>
                  <label class="toggle-button">
                    <input class="toggle-button-control" type="checkbox" name="stufe" value="aa" aria-invalid="false">
                    AA
                  </label>
                  <label class="toggle-button">
                    <input class="toggle-button-control" type="checkbox" name="stufe" value="aaa" aria-invalid="false">
                    AAA
                  </label>
                </div>
              </fieldset>
              <button type="submit" class="button-secondary"><span>Filtern</span></button>
            </div>
            <div class="data-table-count" id="${id}-count">
              <p role="status">2 von 86 Kriterien</p>
              <a href="/kriterien">Alle 86 Kriterien zeigen</a>
            </div>
            ${SORTING}
          </form>
          <form method="post" autocomplete="off">
            <div class="data-table-choose-all">
              <label class="field-choice">
                <input class="field-checkbox" type="checkbox">
                Alle 2 auswählen
              </label>
              <a href="#${id}-actions">Zu den Aktionen</a>
            </div>
            ${writeRecords(id)}
            <div class="data-table-actions" id="${id}-actions" tabindex="-1">
              <div aria-live="assertive"></div>
              <button
                type="submit"
                class="button-secondary"
                name="aktion"
                value="print"
                aria-describedby="auswahl"><span>Prüfliste drucken</span></button>
              <p class="data-table-chosen" id="auswahl"></p>
            </div>
          </form>
          <p class="visually-hidden" role="status"></p>
        </div>`),
    )
  })

  it('can be a table that people only sort', async () => {
    const page = mountExample(COLORS, {
      order: ref('kontrast-absteigend'),
      columns: [
        { key: 'farbe', label: 'Farbe', sortable: true },
        { key: 'hex', label: 'Hexwert' },
        { key: 'kontrast', label: 'Kontrast zu Weiß', sortable: true, numeric: true },
      ],
      colors: [
        { id: 'gelb', farbe: 'Gelb', hex: '#fcea10', kontrast: 1.2 },
        { id: 'anthrazit', farbe: 'Anthrazit', hex: '#2f3033', kontrast: 13.2 },
      ],
    })
    await nextTick()
    const viewId = page.get('form').attributes('id')
    expect(canonicalize(page.html({ raw: true }))).toBe(
      canonicalize(`
        <div class="data-table">
          <form id="${viewId}" action="#${viewId!.replace('-view', '-count')}">
            <div class="data-table-count"><p role="status">2 Farben</p></div>
            <div class="data-table-sorting">
              <div class="field">
                <label class="field-label" for="sortierung">Sortieren nach</label>
                <div class="field-dropdown">
                  <select class="field-dropdown-control" id="sortierung" name="sortierung" aria-invalid="false" data-size="34">
                    <option value="farbe-aufsteigend">Farbe, aufsteigend</option>
                    <option value="farbe-absteigend">Farbe, absteigend</option>
                    <option value="kontrast-aufsteigend">Kontrast zu Weiß, aufsteigend</option>
                    <option value="kontrast-absteigend" selected>Kontrast zu Weiß, absteigend</option>
                  </select>
                </div>
              </div>
              <button type="submit" class="button-secondary"><span>Sortieren</span></button>
            </div>
          </form>
          <div class="table-scroll" data-fits>
            <table class="data-table-records" role="table">
              <caption class="visually-hidden">Farben und ihr Kontrast zu Weiß.<span class="data-table-sort-hint"> Die Buttons in der ersten Zeile sortieren die Tabelle.</span></caption>
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader"><button type="submit" class="data-table-sort" form="${viewId}" name="sortierung" value="farbe-aufsteigend">Farbe</button></th>
                  <th scope="col" role="columnheader">Hexwert</th>
                  <th scope="col" role="columnheader" class="numeric" aria-sort="descending"><button type="submit" class="data-table-sort" form="${viewId}" name="sortierung" value="kontrast-aufsteigend">Kontrast zu Weiß</button></th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                <tr role="row"><th scope="row" role="rowheader">Anthrazit</th><td role="cell" data-label="Hexwert"><span class="identifier">#2f3033</span></td><td role="cell" class="numeric" data-label="Kontrast zu Weiß">13.2</td></tr>
                <tr role="row"><th scope="row" role="rowheader">Gelb</th><td role="cell" data-label="Hexwert"><span class="identifier">#fcea10</span></td><td role="cell" class="numeric" data-label="Kontrast zu Weiß">1.2</td></tr>
              </tbody>
            </table>
          </div>
          <p class="visually-hidden" role="status"></p>
        </div>`),
    )
  })

  it('has neither buttons nor a sentence about them if nobody can sort', () => {
    const state = createTableState({ columns: [{ key: 'kriterium', label: 'Kriterium' }] })
    state.order.value = 'kriterium-aufsteigend'
    const page = mountTable(state)
    expect(page.find('thead button').exists()).toBe(false)
    expect(page.find('.data-table-sorting').exists()).toBe(false)
    expect(page.get('caption').text()).toBe('Erfolgskriterien der WCAG 2.2.')
  })

  it('tints every other row instead of drawing lines', () => {
    const page = mountTable(createTableState({ stripes: true }))
    expect(page.get('.data-table').classes()).toEqual(['data-table', 'data-table-with-stripes'])
  })

  it('has its actions above the rows, and the link to them behind the last one', () => {
    const page = mountTable(createTableState({ actionsAtTop: true }))
    const actionsId = page.get('.data-table-actions').attributes('id')
    const parts = page.get('form[method="post"]').element.children
    expect(page.get('.data-table').classes()).toContain('data-table-actions-at-top')
    expect(Array.from(parts, ({ className }) => className)).toEqual([
      'data-table-actions',
      'data-table-choose-all',
      'table-scroll',
      'data-table-to-actions',
    ])
    expect(page.find('.data-table-choose-all a').exists()).toBe(false)
    expect(page.get('.data-table-to-actions').attributes('href')).toBe(`#${actionsId}`)
    expect(page.get('.data-table-to-actions').text()).toBe('Zu den Aktionen')
  })

  it('has no actions above the rows if there are none', () => {
    const page = mountTable(createTableState({ actions: [], actionsAtTop: true }))
    expect(page.get('.data-table').classes()).toEqual(['data-table'])
    expect(page.find('form[method="post"], [type="checkbox"], .data-table-actions').exists()).toBe(
      false,
    )
  })

  it('has its actions in a toolbar', () => {
    const page = mountTable(
      createTableState({
        nouns: { one: 'Datei', many: 'Dateien' },
        toolbar: 'in-blocks',
        actions: [
          { name: 'herunterladen', label: 'Herunterladen', icon: 'download' },
          { name: 'drucken', label: 'Drucken', icon: 'print' },
          { name: 'loeschen', label: 'Löschen', icon: 'delete', startsGroup: true },
        ],
      }),
    )
    const toolbar = page.get('.data-table-actions .toolbar')
    expect(toolbar.classes()).toEqual(['toolbar', 'toolbar-in-blocks'])
    expect(toolbar.attributes()).toMatchObject({
      role: 'group',
      'aria-label': 'Aktionen für ausgewählte Dateien',
    })
    expect(canonicalize(toolbar.element.innerHTML)).toContain(
      canonicalize(`
        <div class="toolbar-group">
          <button type="submit" class="button-secondary" name="aktion" value="herunterladen" aria-describedby="auswahl"><span class="icon icon-download" aria-hidden="true"></span><span>Herunterladen</span></button>
          <button type="submit" class="button-secondary" name="aktion" value="drucken" aria-describedby="auswahl"><span class="icon icon-print" aria-hidden="true"></span><span>Drucken</span></button>
        </div>
        <div class="toolbar-group">
          <button type="submit" class="button-secondary" name="aktion" value="loeschen" aria-describedby="auswahl"><span class="icon icon-delete" aria-hidden="true"></span><span>Löschen</span></button>
        </div>
        <p class="data-table-chosen" id="auswahl"></p>`),
    )
  })

  it('says instead of the rows that no record fits the filters', () => {
    const page = mountTable(createTableState({ records: [], total: 86, allTo: '/kriterien' }))
    expect(page.get('.data-table-count p').text()).toBe('Kein Kriterium passt zu deinen Filtern.')
    expect(page.get('.data-table-count a').text()).toBe('Alle 86 Kriterien zeigen')
    expect(page.find('table, .data-table-sorting, form[method="post"]').exists()).toBe(false)
    expect(page.findAll('[role="status"]')).toHaveLength(2)
  })

  it('shows the pagination of the app below the rows, as long as there are any', async () => {
    const state = createTableState({ found: 86, page: 2, pages: 13 })
    const page = mountTable(state, '<template #pagination><nav>Seiten</nav></template>')
    expect(page.get('form[method="post"] + nav').text()).toBe('Seiten')
    expect(page.get('.data-table-count p').text()).toBe('86 Kriterien, Seite 2 von 13')
    expect(page.get('.data-table-choose-all').text()).toContain('Alle 7 auf dieser Seite auswählen')
    state.table.value = { ...state.table.value, records: [], found: 0, page: 1, pages: 1 }
    await nextTick()
    expect(page.find('nav').exists()).toBe(false)
  })

  it('leaves its attributes on the element around everything', () => {
    const page = mountTable(createTableState({ id: 'kriterien', class: 'wide' }))
    expect(page.get('#kriterien').classes()).toEqual(['data-table', 'wide'])
  })

  describe('a cell', () => {
    it('shows what the app puts there, and otherwise the value', () => {
      const page = mountTable(
        createTableState(),
        `<template #cell="{ column, record }">
          <a v-if="column === 'kriterium'" :href="'/kriterien/' + record.id">{{ record.kriterium }}</a>
          <b v-if="column === 'stufe'">Stufe {{ record.stufe }}</b>
        </template>`,
      )
      const [name, level, principle] = page.get('tbody tr').findAll('th, td:not(:first-child)')
      expect(name!.classes()).toEqual(['record-link'])
      expect(name!.get('a').attributes('href')).toBe('/kriterien/2.4.3')
      expect(level!.html({ raw: true })).toContain('<b>Stufe A</b>')
      expect(level!.classes()).toEqual([])
      expect(principle!.text()).toBe('Bedienbar')
    })

    it('knows a link of the library that names the record', () => {
      const page = mountTable(
        createTableState(),
        `<template #cell="{ column, record }">
          <DbfLink v-if="column === 'kriterium'" to="/kriterium">{{ record.kriterium }}</DbfLink>
          <DbfLink v-else-if="column === 'prinzip'" to="/prinzip">{{ record.prinzip }}</DbfLink>
        </template>`,
      )
      expect(page.findAll('tbody tr:first-child .record-link')).toHaveLength(1)
      expect(page.get('tbody tr .record-link').element.tagName).toBe('TH')
    })

    it('says that a value is missing, whatever the app would show', () => {
      const [first] = CRITERIA
      const page = mountTable(
        createTableState({ records: [{ ...first, stufe: undefined, prinzip: '' }] }),
        '<template #cell="{ column, record }"><i>{{ record[column] }}</i></template>',
      )
      const texts = page.findAll('tbody td[data-label]').map((cell) => cell.text())
      expect(texts).toEqual(['keine Angabe', 'keine Angabe'])
    })

    it('names a record without a name in its checkbox, too', () => {
      const page = mountTable(createTableState({ records: [{ id: '1', stufe: 'A' }] }))
      expect(page.get('tbody th').text()).toBe('keine Angabe')
      expect(page.get('tbody .field-choice').text()).toBe('keine Angabe')
    })
  })

  describe('warns developers', () => {
    it('about an order that names no column or no direction, and keeps the records as they are', () => {
      const state = createTableState({ records: CRITERIA.toReversed() })
      state.order.value = 'farbe-aufsteigend'
      expect(readRows(mountTable(state))[0]).toBe('2.4.13')
      expectWarning('The `order` of a data table')
    })

    it('about actions without a message for people who have chosen nothing', () => {
      mountTable(createTableState({ noneChosen: undefined }))
      expectWarning('needs `noneChosen`')
    })

    it('about a table without records that does not say why', () => {
      const page = mountTable(createTableState({ records: [], noneFound: undefined }))
      expectWarning('needs `noneFound`')
      expect(page.get('.data-table-count').text()).toBe('0 Kriterien')
    })

    it('about several pages without the number of all records', () => {
      mountTable(createTableState({ pages: 3 }))
      expectWarning('needs `found`')
    })
  })
})
