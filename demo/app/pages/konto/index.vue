<script setup lang="ts">
/**
 * Account of Kim Beispiel.
 */
import OrganisationTable from '../../organisations/OrganisationTable.vue'

definePageMeta({ title: 'Mein Konto' })
</script>

<template>
  <div class="app-head"><h1>Mein Konto</h1></div>
  <DbfDescriptionList>
    <DbfDescription name="Name">Kim Beispiel</DbfDescription>
    <DbfDescription name="E-Mail-Adresse">kim@example.org</DbfDescription>
    <DbfDescription name="Anmeldung">
      Mit Passwort und Code
      <template #change><DbfLink to="/konto/passwort">Passwort ändern</DbfLink></template>
    </DbfDescription>
  </DbfDescriptionList>
  <h2>Deine Rollen</h2>
  <OrganisationTable caption="Deine Rollen" />
</template>
