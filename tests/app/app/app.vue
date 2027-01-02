<script setup lang="ts">
/**
 * The test app: every page stands in the frame that it asks for. The navigation of the frame moves the focus to every new
 * page, so the app leaves out `<NuxtRouteAnnouncer>`, which would read out the title a second time.
 */
</script>

<template>
  <NuxtLayout><NuxtPage /></NuxtLayout>
</template>
