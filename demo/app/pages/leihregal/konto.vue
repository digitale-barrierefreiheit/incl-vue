<script setup lang="ts">
/**
 * Account of Kim Beispiel in the small app.
 */
definePageMeta({ layout: 'small-app' })

useHead({ title: 'Mein Konto' })
</script>

<template>
  <div class="app-head"><h1>Mein Konto</h1></div>
  <DbfDescriptionList>
    <DbfDescription name="Name">Kim Beispiel</DbfDescription>
    <DbfDescription name="Aufgabe">Geräte verleihen</DbfDescription>
  </DbfDescriptionList>
</template>
