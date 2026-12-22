/**
 * Checks that the server shows everything that people have answered, and that the browser takes over
 * its HTML without a difference.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { createSSRApp, type App } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { dbfComponents } from '../plugin.ts'
import { defineExample } from './examples.ts'

/**
 * Form with an answer to every question.
 */
const ANSWERED_FORM = `
  <form>
    <DbfTextField model-value="Anna" label="Name" hint="Wie wir dich ansprechen." />
    <DbfTextArea model-value="Hallo" label="Nachricht" hint="Höchstens 9 Zeichen." :limit="9" />
    <DbfDropdown model-value="by" label="Bundesland" :options="states" />
    <DbfRadioGroup model-value="video" legend="Teilnahme" error="Wähle neu.">
      <DbfRadioButton value="vor-ort" disabled hint="Alle Plätze sind belegt.">Vor Ort</DbfRadioButton>
      <DbfRadioButton value="video">Per Videotelefonie</DbfRadioButton>
    </DbfRadioGroup>
    <DbfRadioGroup model-value="telefon" legend="Antwort">
      <DbfSegmentedButton>
        <DbfSegment value="email" disabled hint="Uns fehlt deine Adresse.">E-Mail</DbfSegment>
        <DbfSegment value="telefon">Telefon</DbfSegment>
      </DbfSegmentedButton>
    </DbfRadioGroup>
    <DbfCheckboxGroup :model-value="['montag']" legend="Tage">
      <DbfToggleButton value="montag">Montag</DbfToggleButton>
      <DbfToggleButton value="mittwoch">Mittwoch</DbfToggleButton>
    </DbfCheckboxGroup>
    <DbfCheckboxGroup legend="Datenschutz">
      <DbfCheckbox :model-value="true">Einverstanden</DbfCheckbox>
    </DbfCheckboxGroup>
    <DbfButton type="submit" loading loading-label="Es dauert noch.">Senden</DbfButton>
  </form>`

/**
 * Page with everything that does not belong to a form.
 */
const PAGE = `
  <div>
    <p>Lies die <DbfLink to="https://www.w3.org" hreflang="en">Regeln</DbfLink>, bevor du beginnst.</p>
    <DbfLinkList><li><DbfLink to="/satzung.pdf" :file="file">Satzung</DbfLink></li></DbfLinkList>
    <DbfCallToAction to="/antrag">Werde Mitglied</DbfCallToAction>
    <DbfCardList>
      <DbfCard v-for="topic in ['Aufklären', 'Beraten']" :key="topic" to="/kb" :heading-level="3">
        <template #title>{{ topic }}</template>
        Text
      </DbfCard>
    </DbfCardList>
    <DbfErrorSummary title="Nicht gesendet." :errors="{ email: 'Gib deine Adresse ein.' }" />
    <DbfNotice type="info" live="polite">Text</DbfNotice>
    <DbfNotice type="error" live="assertive" :open="false">Text</DbfNotice>
    <DbfIconButton icon="search" label="Suche" />
    <DbfButton disabled-reason="Es gibt keine Verbindung.">Speichern</DbfButton>
    <DbfToggleButton :model-value="true" icon="captions">Untertitel</DbfToggleButton>
    <DbfSwitchGroup legend="Videos">
      <DbfSwitch :model-value="true" hint="Eine Stimme beschreibt das Bild.">Audiodeskription</DbfSwitch>
      <DbfSwitch v-if="true" :model-value="false">Untertitel</DbfSwitch>
    </DbfSwitchGroup>
    <DbfSegmentedButton model-value="woche" legend="Zeitraum">
      <DbfSegment value="woche">Woche</DbfSegment>
      <DbfSegment value="monat" disabled hint="Es lädt noch.">Monat</DbfSegment>
    </DbfSegmentedButton>
  </div>`

/**
 * Creates an app that starts with the HTML of the server.
 *
 * @param template - Template of the page.
 * @returns The app, the same on the server and in the browser.
 */
function createPage(template: string): App {
  const states = [
    { value: 'be', label: 'Berlin' },
    { value: 'by', label: 'Bayern' },
  ]
  const file = { format: 'PDF', bytes: 145_000 }
  return createSSRApp(defineExample(template, { states, file })).use(dbfComponents)
}

/**
 * Renders a page on the server and shows it in the browser before its scripts have loaded.
 *
 * @param template - Template of the page.
 * @returns The element around the page.
 */
async function openPage(template: string): Promise<HTMLElement> {
  const container = document.createElement('div')
  container.innerHTML = await renderToString(createPage(template))
  return container
}

describe('a page from the server', () => {
  it.each([
    ['a form', ANSWERED_FORM],
    ['everything else', PAGE],
  ])('is the same in the browser: %s', async (_content, template) => {
    const container = await openPage(template)
    const elements = [...container.querySelectorAll('*')]
    const app = createPage(template)
    app.mount(container)
    expect([...container.querySelectorAll('*')]).toEqual(elements)
    app.unmount()
  })

  it('shows the answers before its scripts have loaded', async () => {
    const container = await openPage(ANSWERED_FORM)
    expect(container.querySelector('input')?.value).toBe('Anna')
    expect(container.querySelector('textarea')?.value).toBe('Hallo')
    expect(container.querySelector('select')?.value).toBe('by')
    expect(
      [...container.querySelectorAll('input:checked')].map(
        (input) => input.closest('label')?.textContent,
      ),
    ).toEqual(['Per Videotelefonie', 'Telefon', 'Montag', 'Einverstanden'])
  })
})
