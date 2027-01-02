<script setup lang="ts">
/**
 * Page after people have signed out.
 */
definePageMeta({ title: 'Du bist abgemeldet', isSignedOut: true })
</script>

<template>
  <div class="app-head"><h1>Du bist abgemeldet</h1></div>
  <p>In einer echten App wäre alles gespeichert, was du gemacht hast.</p>
  <p><DbfCallToAction to="/anmelden">Wieder anmelden</DbfCallToAction></p>
</template>
