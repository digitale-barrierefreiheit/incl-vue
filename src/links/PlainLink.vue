<script setup lang="ts">
/**
 * Link of an app without Nuxt: Vue Router opens the pages of the app without loading them anew, if
 * the app uses it. The browser opens every other destination in the same tab.
 */
import { computed, resolveDynamicComponent } from 'vue'

const { to, external = false } = defineProps<{
  /** Path or address that the link leads to. */
  to: string
  /**
   * Whether the browser opens the destination, although its address looks like a page of the app.
   *
   * @default false
   */
  external?: boolean
}>()

defineSlots<{
  /** Words of the link. */
  default(): unknown
}>()

/**
 * Beginning of an address with a scheme or a host, which no page of the app has.
 */
const ABSOLUTE_ADDRESS = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i

/**
 * Link of Vue Router, or only its name in an app without a router.
 */
const RouterLink = resolveDynamicComponent('RouterLink')

/**
 * Whether the app opens the destination itself.
 */
const opensInApp = computed(
  () => typeof RouterLink !== 'string' && !external && !ABSOLUTE_ADDRESS.test(to),
)
</script>

<template>
  <component :is="RouterLink" v-if="opensInApp" :to><slot /></component>
  <a v-else :href="to"><slot /></a>
</template>
