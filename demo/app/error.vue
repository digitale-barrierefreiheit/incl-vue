<script setup lang="ts">
/**
 * Page for an address at which there is nothing. It says why that may be and where people can go on.
 */
import { useOrganisationAddress } from './organisations/use-organisation-address.ts'
import { useOrganisation } from './organisations/use-organisation.ts'
import DemoStrip from './frame/DemoStrip.vue'

defineOptions({ name: 'MissingPage' })

/**
 * Organisation in the address, if it names one.
 */
const organisation = useOrganisation()

/**
 * Address of an organisation in which people can go on.
 */
const home = useOrganisationAddress()

useHead({ title: 'Seite nicht gefunden' })
</script>

<template>
  <DbfSkipLink to="#inhalt" />
  <DemoStrip />
  <NuxtLayout name="default">
    <div class="app-head"><h1>Seite nicht gefunden</h1></div>
    <div class="prose">
      <p>Dafür kann es drei Gründe geben:</p>
      <ul>
        <li>Die Adresse ist nicht vollständig.</li>
        <li>Der Eintrag ist gelöscht.</li>
        <li>Du hast ihn in dieser Demo angelegt und die Seite danach neu geladen.</li>
      </ul>
      <p v-if="organisation">
        Du bist als Kim Beispiel angemeldet und arbeitest in der Organisation
        {{ organisation.name }}.
      </p>
    </div>
    <DbfLinkList>
      <li><DbfLink :to="`${home}/pruefungen`">Alle Prüfungen</DbfLink></li>
      <li><DbfLink to="/organisationen">Organisation wechseln</DbfLink></li>
    </DbfLinkList>
  </NuxtLayout>
</template>
