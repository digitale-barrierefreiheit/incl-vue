<script setup lang="ts">
/**
 * Dropdown and button that sort a data table on a narrow screen, where the names of the columns are missing. Everywhere
 * else they hold the order for the form that filters.
 */
import { shallowRef, watch } from 'vue'
import DbfButton from '../actions/DbfButton.vue'
import DbfDropdown from '../fields/DbfDropdown.vue'
import type { DbfOption } from '../fields/option.ts'
import { ORDER_NAME } from './sort-order.ts'

const { orders, order } = defineProps<{
  /** Orders from which people choose. */
  orders: DbfOption[]
  /** Order in which the rows stand. */
  order: string
}>()

const emit = defineEmits<{
  /** Someone wants the rows in the chosen order. */
  sort: [order: string]
}>()

/**
 * Order that the dropdown shows. It has no effect before people press the button.
 */
const chosenOrder = shallowRef(order)

watch(
  () => order,
  () => {
    chosenOrder.value = order
  },
)
</script>

<template>
  <div class="data-table-sorting">
    <DbfDropdown
      v-model="chosenOrder"
      setting
      label="Sortieren nach"
      :name="ORDER_NAME"
      :options="orders"
    />
    <DbfButton type="submit" variant="secondary" @click.prevent="emit('sort', chosenOrder)">
      Sortieren
    </DbfButton>
  </div>
</template>
