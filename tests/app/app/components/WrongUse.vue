<script setup lang="ts">
/**
 * Uses components in ways that the type check of every app has to notice. No page shows it.
 */
import { LOGO } from '../brand.ts'

/**
 * Text that is no answer to a question with yes or no.
 */
const text = ref('')

/**
 * Logo with a single version, which could not be read on a dark surface.
 */
const singleLogo = { light: '/logo.svg' }

/**
 * Words for the options of a list.
 */
const nouns = { one: 'Sprache', many: 'Sprachen' }
</script>

<template>
  <!-- @vue-expect-error A field needs a label. -->
  <DbfTextField v-model="text" />
  <!-- @vue-expect-error The browser never checks a field itself. -->
  <DbfTextField v-model="text" label="Name" required />
  <!-- @vue-expect-error A text that people give headings and lists needs a label, too. -->
  <DbfRichTextEditor v-model="text" />
  <!-- @vue-expect-error The buttons of an editor show words, symbols or both. -->
  <DbfRichTextEditor v-model="text" label="Text des Beitrags" labels="icons" />
  <!-- @vue-expect-error There is no such variant. -->
  <DbfButton variant="huge">Senden</DbfButton>
  <!-- @vue-expect-error A button that is not available says why. -->
  <DbfButton disabled>Senden</DbfButton>
  <!-- @vue-expect-error A switch is on or off. -->
  <DbfSwitch v-model="text">Untertitel</DbfSwitch>
  <!-- @vue-expect-error A long list says how many options it has, so it needs a word for them. -->
  <DbfSelectionList legend="Welche Sprachen kannst du?" :options="[]" />
  <!-- @vue-expect-error A list with several answers has a list of values. -->
  <DbfSelectionList v-model="text" legend="Welche Sprachen kannst du?" :options="[]" :nouns />
  <!-- @vue-expect-error A list with a single answer has a single value. -->
  <DbfSelectionList :model-value="[text]" legend="Deine Sprache" :options="[]" :nouns single />
  <!-- @vue-expect-error The titles of an accordion are headings, whose level the app knows. -->
  <DbfAccordion><DbfDisclosure title="Kosten">Nichts.</DbfDisclosure></DbfAccordion>
  <!-- @vue-expect-error A navigation needs a name. -->
  <DbfNavigation><DbfNavigationList /></DbfNavigation>
  <!-- @vue-expect-error A group needs a title that opens it. -->
  <DbfNavigationGroup />
  <!-- @vue-expect-error There is no such reason to mark a link. -->
  <DbfNavigationLink to="/kb" current="true">Wissen</DbfNavigationLink>
  <!-- @vue-expect-error Breadcrumbs begin with the pages above the current one. -->
  <DbfBreadcrumbs current-page="Overlay-Tools" />
  <!-- @vue-expect-error A pagination asks for the address of every page. -->
  <DbfPagination label="Seiten der Artikel" :page="1" :pages="9" to="/articles" />
  <!-- @vue-expect-error A carousel needs a name. -->
  <DbfCarousel><DbfCarouselItem caption="Unser Sommerfest" /></DbfCarousel>
  <!-- @vue-expect-error The sections of Tabs begin with headings, whose level the app knows. -->
  <DbfTabs label="Dein Gerät"><DbfTab id="mac" label="Mac" title="Auf dem Mac" /></DbfTabs>
  <!-- @vue-expect-error Links lead to every section by its id. -->
  <DbfTab label="Mac" title="Auf dem Mac">Öffne die Einstellungen.</DbfTab>
  <!-- @vue-expect-error A section begins with a heading that is clear without its tab. -->
  <DbfTab id="mac" label="Mac">Öffne die Einstellungen.</DbfTab>
  <!-- @vue-expect-error A branch needs a title that opens it. -->
  <DbfTreeBranch />
  <!-- @vue-expect-error An entry of a tree is a link, never only a text. -->
  <DbfTreeLink>Satzung</DbfTreeLink>
  <!-- @vue-expect-error An entry of a tree is the current one or not; there is no reason to name. -->
  <DbfTreeLink to="/satzung.pdf" current="page">Satzung</DbfTreeLink>
  <!-- @vue-expect-error A number means nothing without a word that says what it counts. -->
  <DbfBadgeCount :count="3" />
  <!-- @vue-expect-error There is no such weight. -->
  <DbfBadge type="new">Neu</DbfBadge>
  <!-- @vue-expect-error The loading sign says what loads. -->
  <DbfLoading loading />
  <!-- @vue-expect-error Screen readers need the value of a bar in words. -->
  <DbfProgress running label="Foto wird hochgeladen" :value="4" />
  <!-- @vue-expect-error A goal is how much it shall be, not only how much there is. -->
  <DbfGoal :reached="43" />
  <!-- @vue-expect-error A popover is never the most important action of a page. -->
  <DbfPopover variant="primary" label="Schrift einstellen" />
  <!-- @vue-expect-error The button of a dialog says what it does. -->
  <DbfDialog title="Entwurf löschen?" />
  <!-- @vue-expect-error Only the app knows whether it needs an answer, so it opens and closes the dialog. -->
  <DbfDialog open="true" title="Entwurf löschen?" action-label="Löschen" />
  <!-- @vue-expect-error A toolbar needs a name. -->
  <DbfToolbar />
  <!-- @vue-expect-error A button that is not available says why, also in a toolbar. -->
  <DbfToolbarButton disabled>Rückgängig</DbfToolbarButton>
  <!-- @vue-expect-error A ribbon leads into its text, so it needs to know which one that is. -->
  <DbfRibbon label="Rezept bearbeiten" />
  <!-- @vue-expect-error A ribbon knows its tabs by their ids. -->
  <DbfRibbonTab label="Start" />
  <!-- @vue-expect-error A ribbon has no room for a frame around everything. -->
  <DbfRibbon label="Rezept bearbeiten" content-id="rezept" look="in-frame" />
  <!-- @vue-expect-error Screen readers need the name of a table. -->
  <DbfDataTable :nouns :columns="[]" :records="[]" />
  <!-- @vue-expect-error A table says how many records it has, so it needs a word for them. -->
  <DbfDataTable caption="Sprachen" :columns="[]" :records="[]" />
  <!-- @vue-expect-error Every column needs a name. -->
  <DbfDataTable caption="Sprachen" :nouns :columns="[{ key: 'name' }]" :records="[]" />
  <!-- @vue-expect-error Every record needs an id, by which the table knows the chosen ones. -->
  <DbfDataTable caption="Sprachen" :nouns :columns="[]" :records="[{ name: 'Englisch' }]" />
  <!-- @vue-expect-error An entry of a collection has a title, and only the page knows its level. -->
  <DbfCollectionItem to="/news"><template #title>Neuigkeiten</template></DbfCollectionItem>
  <!-- @vue-expect-error There is no such kind of list. -->
  <DbfCollection type="images" />
  <!-- @vue-expect-error A code says how many digits it has, so that the field is as wide. -->
  <DbfCodeField v-model="text" label="Code" />
  <!-- @vue-expect-error Password managers need to know whether a password is new. -->
  <DbfPasswordField v-model="text" label="Passwort" />
  <!-- @vue-expect-error A logo needs a version for dark surfaces. -->
  <DbfHeader :logo="singleLogo">Termine</DbfHeader>
  <!-- @vue-expect-error A footer needs the logo, too. -->
  <DbfFooter><template #contact>Musterstraße 1</template></DbfFooter>
  <!-- @vue-expect-error An app has a name. -->
  <DbfAppFrame to="/" :logo="LOGO">Übersicht</DbfAppFrame>
  <!-- @vue-expect-error There is no such variant of the frame. -->
  <DbfAppFrame name="Prüfbuch" to="/" :logo="LOGO" variant="dark">Übersicht</DbfAppFrame>
  <!-- @vue-expect-error An area in the column needs a symbol, without which nobody finds it in a narrow one. -->
  <DbfAppArea to="/defects">Mängel</DbfAppArea>
</template>
