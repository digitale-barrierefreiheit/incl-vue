<script setup lang="ts">
/**
 * Page on which people change to another organisation.
 */
import OrganisationTable from '../organisations/OrganisationTable.vue'

definePageMeta({ title: 'Organisation wechseln' })
</script>

<template>
  <div class="app-head"><h1>Organisation wechseln</h1></div>
  <p>Die zuletzt geöffnete Organisation steht oben.</p>
  <OrganisationTable caption="Organisation wechseln" show-last-visit />
  <p>Fehlt eine Organisation? Bitte die Verwaltung dort um eine Einladung.</p>
</template>
