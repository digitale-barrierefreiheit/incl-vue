<script setup lang="ts">
/**
 * Organisation in which people work, with the way to another one.
 */
import { computed } from 'vue'
import DbfLink from '../links/DbfLink.vue'
import type { AppTenant } from './app-identity.ts'

const { tenant } = defineProps<{
  /** The organisation. */
  tenant: AppTenant
}>()

/**
 * What the app calls it.
 */
const label = computed(() => tenant.label ?? 'Organisation')
</script>

<template>
  <p class="app-tenant">
    <span class="app-tenant-label">{{ label }}<span class="visually-hidden">:</span></span>
    <strong>{{ tenant.name }}</strong>
    <DbfLink v-if="tenant.changeTo" :to="tenant.changeTo">
      <span class="visually-hidden">{{ `${label} ` }}</span>Wechseln
    </DbfLink>
  </p>
</template>
