<script setup lang="ts">
/**
 * Frame of a website: its header and its footer.
 */
import { MANUAL } from '../brand/addresses.ts'
import LegalLinks from '../brand/LegalLinks.vue'
import { LOGO } from '../brand/logos.ts'
import { useBrowserTitle } from '../frame/use-browser-title.ts'
import { useOrganisationAddress } from '../organisations/use-organisation-address.ts'

defineOptions({ name: 'InventedWebsite' })

/**
 * First page of the large app.
 */
const app = useOrganisationAddress()

useBrowserTitle({ places: ['Digitale Barrierefreiheit e.V.'] })
</script>

<template>
  <DbfHeader :logo="LOGO" menu-title="Menü">
    <template #tools>
      <DbfNavigationLink :to="MANUAL">Handbuch</DbfNavigationLink>
    </template>
    <DbfNavigationLink to="/website">Website</DbfNavigationLink>
    <DbfNavigationLink to="/website/termine">Termine</DbfNavigationLink>
    <li><DbfCallToAction :to="app">Zum Prüfbuch</DbfCallToAction></li>
  </DbfHeader>
  <main id="inhalt" tabindex="-1"><slot /></main>
  <DbfFooter id="footer" :logo="LOGO">
    <template #contact>
      <p>Postfach 4104<br />90021 Nürnberg</p>
      <p>
        <DbfLink to="mailto:verein@digitale-barrierefreiheit.org"
          >verein@digitale-barrierefreiheit.org</DbfLink
        >
      </p>
    </template>
    <DbfNavigation label="Mehr in dieser Demo">
      <DbfNavigationList title="Mehr in dieser Demo">
        <DbfNavigationLink :to="app">Prüfbuch</DbfNavigationLink>
        <DbfNavigationLink to="/leihregal">Leihregal</DbfNavigationLink>
        <DbfNavigationLink :to="`${app}/komponenten`">Alle Komponenten</DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>
    <template #rows>
      <DbfNavigation label="Rechtliches" row secondary>
        <DbfNavigationList><LegalLinks /></DbfNavigationList>
      </DbfNavigation>
    </template>
  </DbfFooter>
</template>
