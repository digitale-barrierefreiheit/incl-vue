<script setup lang="ts">
/**
 * Header of an app: the bar with name, organisation, account and colors, and the areas in a column beside the content.
 */
import { computed } from 'vue'
import AppearanceSwitches from '../colors/AppearanceSwitches.vue'
import DbfNavigation from '../navigation/DbfNavigation.vue'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'
import type { AppIdentity } from './app-identity.ts'
import AppAccount from './AppAccount.vue'
import AppMenu from './AppMenu.vue'
import AppName from './AppName.vue'
import AppTenant from './AppTenant.vue'
import { holdsGroup } from './area-groups.ts'
import ColumnButton from './ColumnButton.vue'

const { identity, inOneColumn, tenantInColumn } = defineProps<{
  /** What the header says. */
  identity: AppIdentity
  /** Whether everything stands in the column, and not in a bar above it. */
  inOneColumn: boolean
  /** Whether the organisation stands at the top of the column. */
  tenantInColumn: boolean
}>()

const emit = defineEmits<{
  /** Someone wants to sign out. */
  signOut: [event: SubmitEvent]
}>()

const slots = defineSlots<{
  /** The areas. A page that belongs to no organisation has none. */
  areas?(): unknown
}>()

/**
 * Areas and groups of them.
 */
const areas = useSlotNodes('areas')

/**
 * Whether there is a column. Without areas a wide window shows only the bar.
 */
const hasColumn = computed(() => slots.areas !== undefined)

/**
 * Whether account and colors stand only at the end of the column.
 */
const isBarShort = computed(() => hasColumn.value && inOneColumn)

/**
 * Whether the organisation stands above the areas, and not behind the name of the app.
 */
const isTenantAboveAreas = computed(() => hasColumn.value && tenantInColumn && !inOneColumn)

/**
 * Whether people can shrink the column. It has to hold nothing but a plain list of areas: neither an organisation nor the
 * title of a group could be told by a symbol.
 */
const canShrink = computed(
  () => hasColumn.value && !inOneColumn && !isTenantAboveAreas.value && !holdsGroup(areas.value),
)
</script>

<template>
  <header class="app-header">
    <div class="app-bar">
      <AppName :identity />
      <AppTenant v-if="identity.tenant && !isTenantAboveAreas" :tenant="identity.tenant" />
      <DbfNavigation v-if="identity.account && !isBarShort" label="Konto">
        <AppAccount :account="identity.account" @sign-out="emit('signOut', $event)" />
      </DbfNavigation>
      <AppearanceSwitches v-if="!isBarShort" place="strip" />
    </div>
    <AppMenu v-if="hasColumn || identity.account" :label="hasColumn ? 'Bereiche' : 'Konto'">
      <template #start>
        <AppTenant v-if="identity.tenant && isTenantAboveAreas" :tenant="identity.tenant" />
        <ColumnButton v-if="canShrink" />
      </template>
      <template v-if="hasColumn" #default><slot name="areas" /></template>
      <template #end>
        <AppAccount
          v-if="identity.account"
          :account="identity.account"
          @sign-out="emit('signOut', $event)"
        />
        <AppearanceSwitches :place="isBarShort ? 'column' : 'menu'" />
      </template>
    </AppMenu>
  </header>
</template>
