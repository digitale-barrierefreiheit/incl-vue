<script setup lang="ts">
/**
 * Header of a small app, with up to five areas: that of a website, with the organisation, the account and the colors in its
 * strip, and the name of the app in the place of the logo.
 */
import { computed } from 'vue'
import AppearanceSwitches from '../colors/AppearanceSwitches.vue'
import { ALSO_IN_MENU } from '../navigation/also-in-menu.ts'
import DbfNavigation from '../navigation/DbfNavigation.vue'
import DbfNavigationList from '../navigation/DbfNavigationList.vue'
import type { AppIdentity } from './app-identity.ts'
import AppAccount from './AppAccount.vue'
import AppName from './AppName.vue'
import AppTenant from './AppTenant.vue'
import { hideAreaSymbols } from './area-symbols.ts'

const { identity } = defineProps<{
  /** What the header says. */
  identity: AppIdentity
}>()

const emit = defineEmits<{
  /** Someone wants to sign out. */
  signOut: [event: SubmitEvent]
}>()

const slots = defineSlots<{
  /** The areas. */
  areas?(): unknown
}>()

/**
 * Class of account and colors in the strip if they stand under „Menü“, too.
 */
const stripClass = computed(() => slots.areas && ALSO_IN_MENU)

hideAreaSymbols()
</script>

<template>
  <header class="header">
    <div class="header-content">
      <div class="header-strip">
        <AppTenant v-if="identity.tenant" :tenant="identity.tenant" />
        <DbfNavigation v-if="identity.account" label="Konto" :class="stripClass">
          <AppAccount :account="identity.account" @sign-out="emit('signOut', $event)" />
        </DbfNavigation>
        <AppearanceSwitches place="strip" :class="stripClass" />
      </div>
      <div class="header-bar">
        <AppName :identity />
        <DbfNavigation v-if="$slots.areas" class="header-areas" label="Bereiche" menu-title="Menü">
          <DbfNavigationList><slot name="areas" /></DbfNavigationList>
          <div class="header-menu-end">
            <AppAccount
              v-if="identity.account"
              :account="identity.account"
              @sign-out="emit('signOut', $event)"
            />
            <AppearanceSwitches place="menu" />
          </div>
        </DbfNavigation>
      </div>
    </div>
  </header>
</template>
