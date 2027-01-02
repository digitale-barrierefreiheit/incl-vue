<script setup lang="ts">
/**
 * Frame of a small app, whose few areas stand in the header. People who lend devices in the library use it.
 */
import LegalLinks from '../brand/LegalLinks.vue'
import { SIGNET } from '../brand/logos.ts'
import { useBrowserTitle } from '../frame/use-browser-title.ts'

/**
 * Settings of the app, which know below which address the demo stands.
 */
const { baseURL } = useRuntimeConfig().app

useBrowserTitle({ places: ['Bücherei Musterstadt', 'Leihregal'] })

/**
 * Ends the visit. In a real app the server does this first.
 */
function signOut(): void {
  void navigateTo('/abgemeldet')
}
</script>

<template>
  <DbfAppFrame
    name="Leihregal"
    to="/leihregal"
    :logo="SIGNET"
    variant="small"
    :tenant="{ name: 'Bücherei Musterstadt' }"
    :account="{
      name: 'Kim Beispiel',
      to: '/leihregal/konto',
      signOutAction: `${baseURL}abgemeldet`,
    }"
    @sign-out.prevent="signOut"
  >
    <template #areas>
      <DbfAppArea to="/leihregal" icon="overview">Ausleihen</DbfAppArea>
      <DbfAppArea to="/leihregal/geraete" icon="template">Geräte</DbfAppArea>
    </template>
    <slot />
    <template #footer>
      <DbfNavigationLink to="/hilfe">Hilfe</DbfNavigationLink>
      <LegalLinks />
    </template>
  </DbfAppFrame>
</template>
