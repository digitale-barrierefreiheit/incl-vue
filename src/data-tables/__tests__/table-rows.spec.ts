/**
 * Checks the rows of a data table when people delete some and take them back.
 *
 * @module
 */
import type { VueWrapper } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import type { DbfDataTableRecord } from '../contents.ts'
import {
  createTableState,
  findButton,
  findRowCheckbox,
  mountTable,
  readRows,
  type TableState,
} from './tables.ts'

/**
 * Creates the record of a file.
 *
 * @param id - Name of the file, which is also its id.
 * @param groesse - Size in megabytes.
 * @returns The record.
 */
function createFile(id: string, groesse: number): DbfDataTableRecord {
  return { id, datei: id, groesse }
}

/**
 * Files in the order of their names.
 */
const FILES = [
  createFile('Antrag', 5),
  createFile('Bericht', 4),
  createFile('Einladung', 3),
  createFile('Protokoll', 2),
  createFile('Satzung', 1),
]

/**
 * Notice in the place of deleted files, as the manual writes it.
 */
const NOTICE = `
  <template #deleted="{ ids }">
    <DbfNotice type="success" :heading-level="3" takes-focus :title="'Gelöscht: ' + ids.join(' ')">
      Sie liegen noch 30 Tage im Papierkorb.
      <template #actions>
        <DbfButton variant="secondary" :id="'undo-' + ids[0]" @click="restore(ids)">
          Rückgängig machen
        </DbfButton>
      </template>
    </DbfNotice>
  </template>`

describe('useTableRows', () => {
  /**
   * State of the app.
   */
  let state: TableState & {
    /** Takes back what people have deleted. */
    restore: (ids: string[]) => void
  }

  /**
   * Page with the table.
   */
  let page: VueWrapper

  /**
   * Ids of the files that people have deleted.
   */
  let deletedIds: string[]

  /**
   * Shows the files that are not deleted.
   */
  function showFiles(): void {
    const records = FILES.filter(({ id }) => !deletedIds.includes(id))
    state.table.value = { ...state.table.value, records }
  }

  /**
   * Lists what stands in the rows, from the first to the last.
   *
   * @returns The name of each file, and the title of each notice.
   */
  function listRows(): string[] {
    const names = page.findAll('tbody > tr').map((row) => row.get('th, h3').text())
    return names.map((name) => name.replace(/^Erledigt: /, ''))
  }

  /**
   * Chooses files and deletes them.
   *
   * @param ids - Names of the files.
   */
  async function remove(...ids: string[]): Promise<void> {
    for (const id of ids) await findRowCheckbox(page, id).setValue(true)
    const button = findButton(page, 'Löschen')
    button.element.focus()
    await button.trigger('click')
    await nextTick()
  }

  /**
   * Takes back what people have deleted at once.
   *
   * @param id - Name of the first of these files.
   */
  async function undo(id: string): Promise<void> {
    const button = page.get<HTMLElement>(`#undo-${id}`)
    button.element.focus()
    await button.trigger('click')
    await nextTick()
  }

  /**
   * Shows the table.
   *
   * @param slots - Slots of the table.
   * @param table - Props that differ from the usual ones.
   */
  function show(slots = NOTICE, table: Record<string, unknown> = {}): void {
    deletedIds = []
    state = {
      ...createTableState({
        caption: 'Deine Dateien',
        nouns: { one: 'Datei', many: 'Dateien' },
        columns: [
          { key: 'datei', label: 'Datei', sortable: true },
          { key: 'groesse', label: 'Größe', sortable: true, numeric: true },
        ],
        records: FILES,
        actions: [{ name: 'delete', label: 'Löschen' }],
        ...table,
      }),
      restore: (ids) => {
        deletedIds = deletedIds.filter((id) => !ids.includes(id))
        showFiles()
      },
    }
    state.act = () => {
      deletedIds.push(...(state.chosen.value ?? []))
      showFiles()
    }
    state.order.value = 'datei-aufsteigend'
    page = mountTable(state, slots)
  }

  beforeEach(() => show())

  it('puts a single notice in the place of the first deleted row', async () => {
    await remove('Protokoll', 'Bericht')
    expect(listRows()).toEqual(['Antrag', 'Gelöscht: Protokoll Bericht', 'Einladung', 'Satzung'])
    const row = page.get('tbody > tr:nth-child(2)')
    expect(row.attributes()).toEqual({ role: 'row' })
    expect(row.element.children).toHaveLength(1)
    expect(row.get('td').attributes()).toEqual({ role: 'cell', colspan: '3' })
  })

  it('gives the focus to its title, although the button of the action is still there', async () => {
    await remove('Bericht')
    expect(document.activeElement).toBe(page.get('h3').element)
    expect(state.chosen.value).toEqual([])
  })

  it('counts only what is left', async () => {
    await remove('Bericht', 'Einladung')
    expect(page.get('.data-table-count p').text()).toBe('3 Dateien')
    expect(page.get('.data-table-choose-all').text()).toContain('Alle 3 auswählen')
  })

  it('gets another notice with every further deletion, and keeps the first one', async () => {
    await remove('Bericht')
    await remove('Protokoll')
    expect(listRows()).toEqual([
      'Antrag',
      'Gelöscht: Bericht',
      'Einladung',
      'Gelöscht: Protokoll',
      'Satzung',
    ])
    expect(document.activeElement).toBe(page.findAll('h3')[1]!.element)
  })

  it('brings the rows back, with the focus on the checkbox of the first one', async () => {
    await remove('Protokoll', 'Bericht')
    await undo('Protokoll')
    expect(listRows()).toEqual(FILES.map(({ id }) => id))
    expect(document.activeElement).toBe(findRowCheckbox(page, 'Bericht').element)
    expect(state.chosen.value).toEqual([])
  })

  it('leaves the focus where people have moved it before the rows are back', async () => {
    await remove('Bericht')
    const { element: head } = findButton(page, 'Größe')
    head.focus()
    state.restore(['Bericht'])
    await nextTick()
    await nextTick()
    expect(document.activeElement).toBe(head)
  })

  it('takes back every deletion on its own', async () => {
    await remove('Bericht')
    await remove('Protokoll')
    await undo('Bericht')
    expect(listRows()).toEqual(['Antrag', 'Bericht', 'Einladung', 'Gelöscht: Protokoll', 'Satzung'])
    expect(document.activeElement).toBe(findRowCheckbox(page, 'Bericht').element)
  })

  it('has the notices above all rows after people have sorted', async () => {
    await remove('Bericht')
    await remove('Protokoll')
    await findButton(page, 'Größe').trigger('click')
    expect(listRows()).toEqual([
      'Gelöscht: Bericht',
      'Gelöscht: Protokoll',
      'Satzung',
      'Einladung',
      'Antrag',
    ])
    await undo('Bericht')
    expect(listRows()).toEqual(['Gelöscht: Protokoll', 'Satzung', 'Einladung', 'Bericht', 'Antrag'])
  })

  it('keeps the table with its notice when all rows are deleted, and offers no action then', async () => {
    await remove(...FILES.map(({ id }) => id))
    expect(listRows()).toEqual([`Gelöscht: ${FILES.map(({ id }) => id).join(' ')}`])
    expect(page.get('.data-table-count p').text()).toBe('0 Dateien')
    expect(page.find('.data-table-choose-all, .data-table-actions').exists()).toBe(false)
    expect(document.activeElement).toBe(page.get('h3').element)
    await undo('Antrag')
    expect(readRows(page)).toEqual(FILES.map(({ id }) => id))
    expect(document.activeElement).toBe(findRowCheckbox(page, 'Antrag').element)
  })

  it('has no notice any more after people have filtered', async () => {
    await remove('Bericht')
    await page.get('form').trigger('submit')
    state.table.value = { ...state.table.value, records: FILES.slice(2) }
    await nextTick()
    expect(listRows()).toEqual(['Einladung', 'Protokoll', 'Satzung'])
  })

  it('has no notice on another page', async () => {
    show(NOTICE, { found: 8, page: 1, pages: 2 })
    await remove('Bericht')
    expect(listRows()).toContain('Gelöscht: Bericht')
    state.table.value = { ...state.table.value, page: 2, records: [createFile('Zeugnis', 7)] }
    await nextTick()
    expect(listRows()).toEqual(['Zeugnis'])
  })

  it('has no notice for rows that leave the table without an action', async () => {
    deletedIds = ['Bericht']
    showFiles()
    await nextTick()
    expect(listRows()).toEqual(['Antrag', 'Einladung', 'Protokoll', 'Satzung'])
  })

  it('has no notice if the app writes none', async () => {
    show('')
    await remove('Bericht')
    expect(readRows(page)).toEqual(['Antrag', 'Einladung', 'Protokoll', 'Satzung'])
  })
})
