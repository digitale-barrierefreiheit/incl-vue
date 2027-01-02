<script setup lang="ts">
/**
 * Everything that leads people through an app or a website.
 */
import { useAddressQuery } from '../../../frame/use-address-query.ts'
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'

definePageMeta({ title: 'Navigation' })

/**
 * Number of pages in the example.
 */
const PAGES = 12

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress().value

/**
 * Page that people have chosen in the example.
 */
const chosenPage = useAddressQuery('seite')

/**
 * Number of this page.
 */
const page = computed(() => Math.min(Number(chosenPage.value[0] ?? 1) || 1, PAGES))

/**
 * Writes the address of a page in the example.
 *
 * @param number - Number of the page.
 * @returns The address.
 */
function addressOf(number: number): string {
  return `${home}/komponenten/navigation?seite=${number}`
}
</script>

<template>
  <div class="app-head"><h1>Navigation</h1></div>
  <ShowcaseEntry name="Navigation">
    <h3>In einer Zeile</h3>
    <DbfNavigation label="Beispiel in einer Zeile" row>
      <DbfNavigationList>
        <DbfNavigationLink :to="`${home}/komponenten/navigation`">Navigation</DbfNavigationLink>
        <DbfNavigationLink :to="`${home}/komponenten/felder`">Felder</DbfNavigationLink>
        <DbfNavigationLink :to="`${home}/komponenten/tabellen`">Tabellen</DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>
    <h3>Mit Gruppen zum Aufklappen</h3>
    <DbfNavigation label="Beispiel mit Gruppen">
      <DbfNavigationGroup title="Komponenten">
        <DbfNavigationLink :to="`${home}/komponenten/navigation`">Navigation</DbfNavigationLink>
        <DbfNavigationLink :to="`${home}/komponenten/felder`">Felder</DbfNavigationLink>
      </DbfNavigationGroup>
      <DbfNavigationGroup title="Prüfbuch">
        <DbfNavigationLink :to="`${home}/pruefungen`">Prüfungen</DbfNavigationLink>
        <DbfNavigationLink :to="`${home}/maengel`">Mängel</DbfNavigationLink>
      </DbfNavigationGroup>
      <DbfNavigationList>
        <DbfNavigationLink to="/hilfe">Hilfe</DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>
  </ShowcaseEntry>
  <ShowcaseEntry name="Breadcrumbs">
    <p>Breadcrumbs stehen auf jeder tieferen Seite dieser Demo, auch auf dieser: ganz oben.</p>
  </ShowcaseEntry>
  <ShowcaseEntry name="Pagination">
    <DbfPagination label="Beispiel mit zwölf Seiten" :page :pages="PAGES" :to="addressOf" />
  </ShowcaseEntry>
  <ShowcaseEntry name="App Frame">
    <p>
      Der App Frame steht um jede Seite dieser Demo. Seine vier Varianten wählst du in den
      <DbfLink :to="`${home}/einstellungen`">Einstellungen</DbfLink>. Eine
      <DbfLink to="/leihregal">kleine App</DbfLink> hat ihre Bereiche oben.
    </p>
  </ShowcaseEntry>
  <ShowcaseEntry name="Header">
    <p>Header und Footer stehen auf einer <DbfLink to="/website">Website</DbfLink>.</p>
  </ShowcaseEntry>
  <ShowcaseEntry name="Footer">
    <p>Der Footer steht am Ende <DbfLink to="/website#footer">derselben Website</DbfLink>.</p>
  </ShowcaseEntry>
</template>
