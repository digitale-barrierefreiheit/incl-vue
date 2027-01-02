<script setup lang="ts">
/**
 * Navigation of an app: in a wide window the column with the areas, in a narrow one „Menü“, at whose end account and colors
 * stand, too.
 */
import { useTemplateRef } from 'vue'
import DbfNavigationGroup from '../navigation/DbfNavigationGroup.vue'
import DbfNavigationList from '../navigation/DbfNavigationList.vue'
import { listLinks } from '../navigation/links-in-slot.ts'
import { useNavigation } from '../navigation/navigation.ts'
import NavigationMenu from '../navigation/NavigationMenu.vue'
import { useSlotNodes } from '../shared/use-slot-nodes.ts'

const { label } = defineProps<{
  /** Name of the navigation for screen readers. */
  label: string
}>()

defineSlots<{
  /** What stands above the menu in the column. */
  start?(): unknown
  /** The areas. */
  default?(): unknown
  /** What stands at the end of the menu. */
  end(): unknown
}>()

/**
 * The navigation on the page.
 */
const navigation = useTemplateRef('navigation')

/**
 * Areas and groups of them.
 */
const areas = useSlotNodes()

useNavigation(navigation, () => listLinks(areas.value, [DbfNavigationGroup]))
</script>

<template>
  <nav ref="navigation" class="navigation app-areas" :aria-label="label">
    <slot name="start" />
    <NavigationMenu title="Menü">
      <DbfNavigationList v-if="$slots.default"><slot /></DbfNavigationList>
      <div class="app-menu-end"><slot name="end" /></div>
    </NavigationMenu>
  </nav>
</template>
