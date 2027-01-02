<script setup lang="ts">
/**
 * Question before defects are gone for good. It names the organisation, because people who work for several ones mix them
 * up easily.
 */
import { useOrganisation } from '../organisations/use-organisation.ts'
import { countDefects } from './defects.ts'

const { count } = defineProps<{
  /** How many defects people want to delete. */
  count: number
}>()

/**
 * Whether the question is there.
 */
const open = defineModel<boolean>('open', { required: true })

const emit = defineEmits<{
  /** People have said yes. */
  delete: []
}>()

/**
 * Organisation to which the defects belong.
 */
const organisation = useOrganisation()

/**
 * Defects in words.
 */
const words = computed(() => countDefects(count))
</script>

<template>
  <DbfDialog
    v-model:open="open"
    :title="`${words} in der ${organisation?.name} löschen?`"
    text="Das lässt sich nicht rückgängig machen. Ist ein Mangel behoben, dann markiere ihn nur so."
    :action-label="`${words} löschen`"
    @action="emit('delete')"
  />
</template>
