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
    <DbfRichTextEditor id="beitrag" model-value="<p>Hallo</p>" label="Beitrag" labels="symbols" subheadings />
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
    <DbfSelectionList :model-value="['en', 'da']" legend="Sprachen" :nouns :options="languages" :first="1" />
    <DbfSelectionList model-value="fi" legend="Vortrag" :nouns :options="languages" scrolls single />
    <DbfPasswordField model-value="" label="Passwort" autocomplete="new-password" :rules :suggest="() => 'Tee'" />
    <DbfCodeField model-value="482173901156" label="Code" :digits="12" />
    <DbfButton type="submit" loading loading-label="Es dauert noch.">Senden</DbfButton>
  </form>`

/**
 * Page with everything that belongs neither to a form nor to the way through an app.
 */
const PAGE = `
  <div>
    <p>Lies die <DbfLink to="https://www.w3.org" hreflang="en">Regeln</DbfLink>, bevor du beginnst.</p>
    <DbfLinkList><li><DbfLink to="/satzung.pdf" :file="file">Satzung</DbfLink></li></DbfLinkList>
    <DbfTree>
      <DbfTreeBranch v-for="folder in ['Verein', 'Presse']" :id="folder" :key="folder" :title="folder">
        <DbfTreeLink to="/satzung.pdf" :file="file">Satzung</DbfTreeLink>
        <DbfTreeBranch title="Protokolle">
          <DbfTreeLink to="/protokoll" sign-in-required>Protokoll</DbfTreeLink>
        </DbfTreeBranch>
      </DbfTreeBranch>
    </DbfTree>
    <DbfCallToAction to="/antrag">Werde Mitglied</DbfCallToAction>
    <DbfCardList>
      <DbfCard v-for="topic in ['Aufklären', 'Beraten']" :key="topic" to="/kb" :heading-level="3">
        <template #title>{{ topic }}</template>
        Text
      </DbfCard>
    </DbfCardList>
    <DbfCarousel v-for="hasWords in [false, true]" :key="hasWords" label="Fotos" :words="hasWords">
      <DbfCarouselItem v-for="name in ['Lauf', 'Chor', 'Fest']" :key="name" :caption="name">
        <img :src="name + '.jpg'" :alt="name" width="900" height="1600">
      </DbfCarouselItem>
    </DbfCarousel>
    <DbfCarousel label="Termine" item-label="Termin">
      <DbfCard v-for="name in ['Lauf', 'Chor', 'Fest']" :key="name" to="/termin" :heading-level="3">
        <template #title>{{ name }}</template>
        Text
      </DbfCard>
    </DbfCarousel>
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
 * Page on which people edit a content and a table, with what tells them how far something has got and what is new.
 */
const WORKSHOP = `
  <div>
    <h1>Rezepte<DbfBadgeCount :count="3" hidden-text="neue" /></h1>
    <DbfCallout close-label="Hinweis schließen">Neu: Zutaten kannst du jetzt suchen.</DbfCallout>
    <DbfToolbar label="Notiz gestalten" labels="symbols">
      <DbfToolbarGroup>
        <DbfToolbarButton icon="undo" direction="backward" disabled-reason="Es gibt nichts rückgängig zu machen.">
          Rückgängig
        </DbfToolbarButton>
        <DbfToolbarButton>Einfügen</DbfToolbarButton>
      </DbfToolbarGroup>
      <DbfToolbarGroup>
        <DbfToggleButton :model-value="true" icon="bold">Fett</DbfToggleButton>
        <DbfToggleButton :model-value="true" disabled hint="Das legt die Vorlage fest.">Farbig</DbfToggleButton>
      </DbfToolbarGroup>
      <DbfSegmentedButton model-value="text" legend="Ansicht" hide-legend>
        <DbfSegment value="text">Text</DbfSegment>
        <DbfSegment value="bild">Bild</DbfSegment>
      </DbfSegmentedButton>
    </DbfToolbar>
    <DbfTextArea model-value="" label="Notiz" />
    <DbfRibbon label="Rezept bearbeiten" content-id="rezept">
      <DbfRibbonTab v-for="tab in ['Start', 'Einfügen']" :id="tab" :key="tab" :label="tab">
        <DbfToolbarGroup v-for="group in ['Verlauf', 'Medien']" :key="group" :label="group">
          <DbfToolbarButton>{{ group }} öffnen</DbfToolbarButton>
        </DbfToolbarGroup>
      </DbfRibbonTab>
    </DbfRibbon>
    <div id="rezept" tabindex="-1">Vier Äpfel und Zimt</div>
    <DbfPopover label="Schrift einstellen"><DbfSwitch :model-value="true">Groß</DbfSwitch></DbfPopover>
    <DbfDialog title="Rezept löschen?" text="Es ist dann weg." action-label="Rezept löschen" show-close />
    <DbfProgress running label="Foto wird hochgeladen" :value="4" value-text="4 von 100 %" cancellable />
    <DbfProgress :running="false" label="Video wird hochgeladen" :value="0" value-text="0 von 100 %">
      <DbfButton>Video hochladen</DbfButton>
    </DbfProgress>
    <DbfLoading loading label="Die Vorschläge werden geladen." />
    <DbfGoal v-for="ring in [false, true]" :key="ring" :reached="43" :target="50" :ring>
      <template #value>43 €</template>
      von 50 € für einen Mixer
    </DbfGoal>
    <DbfDataTable
      order="name-absteigend"
      :chosen="['suppe']"
      caption="Rezepte"
      :nouns="{ one: 'Rezept', many: 'Rezepte' }"
      none-chosen="Wähle mindestens ein Rezept aus."
      :columns="[{ key: 'name', label: 'Name', sortable: true }, { key: 'zeit', label: 'Zeit', number: true }]"
      :records="[{ id: 'kuchen', name: 'Kuchen', zeit: 60 }, { id: 'suppe', name: 'Suppe', zeit: 20 }]"
      :actions="[{ name: 'delete', label: 'Löschen' }]">
      <template #filters><DbfTextField model-value="" label="Zutat" name="zutat" /></template>
      <template #cell="{ column, record }">
        <template v-if="column === 'name'">{{ record.name }}<DbfBadge type="emphasis">Neu</DbfBadge></template>
        <template v-else>{{ record.zeit }} Minuten</template>
      </template>
    </DbfDataTable>
  </div>`

/**
 * Page of a website with header and footer, lists that grow and facts.
 */
const WEBSITE = `
  <div>
    <DbfHeader v-for="menuTitle in [undefined, 'Menü']" :key="String(menuTitle)" :logo="logo" :menu-title="menuTitle">
      <template #languages><DbfNavigationLink to="/leicht">Leichte Sprache</DbfNavigationLink></template>
      <template #tools><DbfNavigationLink to="/suche">Suche</DbfNavigationLink></template>
      <DbfNavigationLink to="/ratgeber">Ratgeber</DbfNavigationLink>
      <li><DbfCallToAction to="/antrag">Werde Mitglied</DbfCallToAction></li>
    </DbfHeader>
    <main>
      <DbfCollection type="date">
        <DbfCollectionItem v-for="day in ['2027-04-09', '2027-04-24']" :key="day" to="/termin" :heading-level="2" :date="day">
          <template #title>Treffen<DbfBadge>Neu</DbfBadge></template>
          Komm vorbei.
          <template #facts><li>Online</li></template>
        </DbfCollectionItem>
      </DbfCollection>
      <DbfDescriptionList columns>
        <DbfDescription name="Kosten"><strong>Keine</strong></DbfDescription>
        <DbfDescription name="Name">Kim<template #change><DbfLink to="/name">Ändern</DbfLink></template></DbfDescription>
      </DbfDescriptionList>
      <DbfColorSchemeSwitch />
      <DbfContrastSwitch />
    </main>
    <DbfFooter :logo="logo">
      <template #contact><p>Musterstraße 1</p></template>
      <template #rows>
        <DbfNavigation label="Rechtliches" row secondary>
          <DbfNavigationList><DbfNavigationLink to="/impressum">Impressum</DbfNavigationLink></DbfNavigationList>
        </DbfNavigation>
      </template>
    </DbfFooter>
  </div>`

/**
 * App in every variant of its frame.
 */
const APP = `
  <div>
    <DbfAppFrame
      v-for="variant in ['plain', 'emphasis', 'one-column', 'small']"
      :key="variant"
      name="Prüfbuch"
      to="/"
      :logo="logo"
      :variant="variant"
      :tenant="{ name: 'Bücherei', changeTo: '/wechseln' }"
      :account="{ name: 'Kim', to: '/konto', signOutAction: '/abmelden' }">
      <template #areas>
        <DbfAppArea v-for="{ title, page } in chapters" :key="page" :to="'/ratgeber/' + page" icon="report">
          {{ title }}<DbfBadgeCount :count="2" hidden-text="neue" />
        </DbfAppArea>
      </template>
      <template #breadcrumbs>
        <DbfBreadcrumbs :steps="[{ text: 'Ratgeber', to: '/ratgeber' }]" current-page="Farben" />
      </template>
      <h1>Farben</h1>
      <p>Der Inhalt</p>
      <template #footer><DbfNavigationLink to="/hilfe">Hilfe</DbfNavigationLink></template>
    </DbfAppFrame>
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
    nouns: { one: 'Sprache', many: 'Sprachen' },
    languages: [
      { value: 'en', label: 'Englisch' },
      { value: 'da', label: 'Dänisch' },
      { value: 'fi', label: 'Finnisch' },
    ],
    file: { format: 'PDF', bytes: 145_000 },
    logo: { light: '/hell.svg', dark: '/dunkel.svg' },
    rules: [{ text: 'mindestens 15 Zeichen', least: 15, count: (text: string) => text.length }],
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
    ['what people work with', WORKSHOP],
    ['a website', WEBSITE],
    ['an app in all its variants', APP],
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
    expect(container.querySelector<HTMLInputElement>('.field-code input')?.value).toBe(
      '4821 7390 1156',
    )
    expect([...container.querySelectorAll('textarea')].map(({ value }) => value)).toEqual([
      'Hallo',
      '<p>Hallo</p>',
    ])
    expect(container.querySelector('select')?.value).toBe('by')
    expect(
      [...container.querySelectorAll('input:checked')].map((input) =>
        input.closest('label')?.textContent.trim(),
      ),
    ).toEqual([
      'Per Videotelefonie',
      'Telefon',
      'Montag',
      'Einverstanden',
      'Englisch',
      'Dänisch',
      'Finnisch',
    ])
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

  it('shows the area in which people are in every variant of an app', async () => {
    const { container } = await openPage(APP)
    const marks = [
      ...container.querySelectorAll('.app-areas [aria-current], .header-areas [aria-current]'),
    ]
    expect(marks.map(({ textContent }) => textContent.trim())).toEqual(
      Array.from({ length: 4 }, () => 'Sehen, 2\u00a0neue'),
    )
  })

  it('shows what people have chosen and what is new before its scripts have loaded', async () => {
    const { container } = await openPage(WORKSHOP)
    expect(
      [...container.querySelectorAll('.toolbar input:checked, .switch input:checked')].map(
        (input) => input.closest('label')?.textContent.trim(),
      ),
    ).toEqual(['Fett', 'Farbig', 'Text', 'Groß'])
    expect(container.querySelector('h1')?.textContent).toBe('Rezepte, 3\u00a0neue')
    expect(container.querySelector('.callout')?.textContent).toContain('Neu: Zutaten')
    expect(
      [...container.querySelectorAll('tbody tr')].map((row) => [
        row.querySelector('th')?.textContent.trim(),
        row.querySelector('input')?.checked,
      ]),
    ).toEqual([
      ['Suppe, Neu', true],
      ['Kuchen, Neu', false],
    ])
  })
})
