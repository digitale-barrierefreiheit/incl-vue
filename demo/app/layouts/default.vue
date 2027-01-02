<script setup lang="ts">
/**
 * Frame of the invented app. Inside an organisation it shows the areas. It names the page in the browser and above its
 * title.
 */
import LegalLinks from '../brand/LegalLinks.vue'
import { SIGNET } from '../brand/logos.ts'
import { useDefects } from '../defects/use-defects.ts'
import { AREAS, findStepsAbove } from '../frame/places.ts'
import { useBrowserTitle } from '../frame/use-browser-title.ts'
import { useFrameChoices } from '../frame/use-frame-choices.ts'
import { usePageName } from '../frame/use-page-name.ts'
import { useOrganisationAddress } from '../organisations/use-organisation-address.ts'
import { useOrganisation } from '../organisations/use-organisation.ts'

defineOptions({ name: 'InventedApp' })

/**
 * Page that people see.
 */
const route = useRoute()

/**
 * Settings of the app, which know below which address the demo stands.
 */
const { baseURL } = useRuntimeConfig().app

/**
 * What people have chosen for the frame.
 */
const choices = useFrameChoices()

/**
 * Organisation in which people work at the moment.
 */
const organisation = useOrganisation()

/**
 * Address of its overview.
 */
const home = useOrganisationAddress()

/**
 * Name of the page.
 */
const pageName = usePageName()

/**
 * Open defects of the organisation.
 */
const { defects } = useDefects()

/**
 * Organisation as the frame shows it.
 */
const tenant = computed(
  () => organisation.value && { name: organisation.value.name, changeTo: '/organisationen' },
)

/**
 * Account of the person who uses the app.
 */
const account = computed(() =>
  route.meta.isSignedOut
    ? undefined
    : { name: 'Kim Beispiel', to: '/konto', signOutAction: `${baseURL}abgemeldet` },
)

/**
 * Pages above this one.
 */
const stepsAbove = computed(() => (route.meta.isStep ? [] : findStepsAbove(route.path)))

useHead({ title: pageName })
useBrowserTitle(() => ({
  warning: choices.value.testEnvironment ? 'Testumgebung' : undefined,
  places: [...(organisation.value ? [organisation.value.name] : []), 'Prüfbuch'],
}))

/**
 * Ends the visit. In a real app the server does this first.
 */
function signOut(): void {
  void navigateTo('/abgemeldet')
}
</script>

<template>
  <DbfAppFrame
    name="Prüfbuch"
    :to="home"
    :logo="SIGNET"
    :variant="choices.variant"
    :tenant
    :tenant-in-column="choices.tenantInColumn"
    :account
    :test-environment="choices.testEnvironment"
    @sign-out.prevent="signOut"
  >
    <template v-if="organisation" #areas>
      <DbfAppArea v-for="{ name, path, icon } in AREAS" :key="path" :to="`${home}${path}`" :icon>
        {{ name
        }}<DbfBadgeCount
          v-if="path === '/maengel' && defects.length > 0"
          :count="defects.length"
          hidden-text="offen"
        />
      </DbfAppArea>
    </template>
    <template v-if="stepsAbove.length > 0" #breadcrumbs>
      <DbfBreadcrumbs :steps="stepsAbove" :current-page="pageName" />
    </template>
    <slot />
    <template #footer>
      <DbfNavigationLink to="/hilfe">Hilfe</DbfNavigationLink>
      <LegalLinks />
    </template>
  </DbfAppFrame>
</template>
