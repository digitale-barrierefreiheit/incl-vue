/**
 * Checks that the server shows everything that people have answered, and that the browser takes over
 * its HTML without a difference.
 *
 * @module
 */
import { describe, expect, it } from 'vitest'
import { openRouter } from './routers.ts'
import { openServerPage, type ServerPage } from './server-pages.ts'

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
 * Page with everything that belongs neither to a form nor to the way through an app.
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
 * Page with everything that leads through an app, and with what shows only a part of its content.
 */
const GUIDE = `
  <div>
    <DbfSkipLink to="#inhalt" />
    <DbfNavigation label="Bereiche" row menu-title="Menü">
      <DbfNavigationList>
        <DbfNavigationLink to="/ratgeber">Ratgeber</DbfNavigationLink>
        <DbfNavigationLink to="/konto" sign-in-required>Konto</DbfNavigationLink>
        <li><DbfCallToAction to="/antrag">Werde Mitglied</DbfCallToAction></li>
      </DbfNavigationList>
    </DbfNavigation>
    <DbfBreadcrumbs :steps="[{ text: 'Startseite', to: '/' }]" current-page="Farben" />
    <DbfNavigation label="Kapitel" menu-title="Kapitel">
      <DbfNavigationGroup v-for="{ title, page } in chapters" :key="title" :title="title">
        <DbfNavigationLink :to="'/ratgeber/' + page">{{ page }}</DbfNavigationLink>
      </DbfNavigationGroup>
    </DbfNavigation>
    <main id="inhalt">
      <DbfNavigation label="Auf dieser Seite" secondary>
        <DbfNavigationList title="Auf dieser Seite">
          <DbfNavigationLink to="#fragen">
            Fragen
            <template #children><DbfNavigationLink to="#dauer">Dauer</DbfNavigationLink></template>
          </DbfNavigationLink>
        </DbfNavigationList>
      </DbfNavigation>
      <h2 id="fragen">Fragen</h2>
      <DbfAccordion :heading-level="3">
        <DbfDisclosure id="dauer" title="Wie lange dauert es?">Eine Stunde.</DbfDisclosure>
        <DbfDisclosure title="Wer darf mitmachen?" :open="true">Alle.</DbfDisclosure>
      </DbfAccordion>
      <DbfDisclosure title="Was ist Kontrast?">Der Unterschied der Helligkeit.</DbfDisclosure>
      <DbfTabs label="Dein Gerät" :heading-level="3">
        <DbfTab v-for="device in ['Mac', 'iPad']" :id="device" :key="device" :label="device" :title="device">
          Öffne die Einstellungen.
        </DbfTab>
      </DbfTabs>
      <DbfPagination label="Seiten" :page="2" :pages="9" :to="(page) => '/ratgeber?seite=' + page" />
    </main>
  </div>`

/**
 * Opens a page of an app with the HTML from the server, before its scripts have arrived.
 *
 * @param template - Template of the page.
 * @returns The page.
 */
async function openPage(template: string): Promise<ServerPage> {
  const state = {
    states: [
      { value: 'be', label: 'Berlin' },
      { value: 'by', label: 'Bayern' },
    ],
    file: { format: 'PDF', bytes: 145_000 },
    chapters: [
      { title: 'Sehen', page: 'farben' },
      { title: 'Hören', page: 'untertitel' },
    ],
  }
  return openServerPage(template, state, [await openRouter('/ratgeber/farben')])
}

describe('a page from the server', () => {
  it.each([
    ['a form', ANSWERED_FORM],
    ['the way through an app', GUIDE],
    ['everything else', PAGE],
  ])('is the same in the browser: %s', async (_content, template) => {
    const { container, start } = await openPage(template)
    const elements = [...container.querySelectorAll('*')]
    start()
    expect([...container.querySelectorAll('*')]).toEqual(elements)
  })

  it('shows the answers before its scripts have loaded', async () => {
    const { container } = await openPage(ANSWERED_FORM)
    expect(container.querySelector('input')?.value).toBe('Anna')
    expect(container.querySelector('textarea')?.value).toBe('Hallo')
    expect(container.querySelector('select')?.value).toBe('by')
    expect(
      [...container.querySelectorAll('input:checked')].map(
        (input) => input.closest('label')?.textContent,
      ),
    ).toEqual(['Per Videotelefonie', 'Telefon', 'Montag', 'Einverstanden'])
  })

  it('shows where people are before its scripts have loaded', async () => {
    const { container } = await openPage(GUIDE)
    expect(
      [...container.querySelectorAll('[aria-current]')].map((element) => element.textContent),
    ).toEqual(['Ratgeber', 'Farben', 'Sehen', 'farben', 'Seite 2'])
    expect(
      [...container.querySelectorAll('details[open] > summary')].map((title) => title.textContent),
    ).toEqual(['Sehen', 'Wer darf mitmachen?'])
  })
})
