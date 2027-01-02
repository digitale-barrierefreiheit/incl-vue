<script setup lang="ts">
/**
 * The demo: a strip that says what it is, and below it the page in its frame. The frame moves the focus to every new page,
 * so the app leaves out `<NuxtRouteAnnouncer>`, which would read out the title a second time.
 */
import favicon from '#logo/favicon.svg'
import DemoStrip from './frame/DemoStrip.vue'

useHead({ link: [{ rel: 'icon', href: favicon }] })
</script>

<template>
  <DbfSkipLink to="#inhalt" />
  <DemoStrip />
  <NuxtLayout><NuxtPage /></NuxtLayout>
</template>
