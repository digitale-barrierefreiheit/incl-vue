<script setup lang="ts">
/**
 * Loading sign: a ring with a sentence in the place where a part of the page loads. It appears after a second,
 * and stays on the page without a word as long as nothing loads.
 */
import { SLOW_LABEL } from '../shared/lasting.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { useLoadingSign } from './loading-sign.ts'

const {
  loading,
  label,
  slowLabel = SLOW_LABEL,
  loadedLabel,
} = defineProps<
  ElementAttributes & {
    /** Whether something loads now. */
    loading: boolean
    /** What loads, as a sentence. */
    label: string
    /**
     * What the sign says besides as soon as its ring stands still, because it takes longer than usual.
     *
     * @default 'Das dauert länger als sonst.'
     */
    slowLabel?: string
    /** What screen readers say at the end. Leave it out after an error, about which a notice speaks. */
    loadedLabel?: string
  }
>()

/**
 * What the sign says now.
 */
const { sentence, isHidden } = useLoadingSign({
  isLoading: () => loading,
  label: () => label,
  slowLabel: () => slowLabel,
  loadedLabel: () => loadedLabel,
})
</script>

<template>
  <div class="loading" :class="{ 'visually-hidden': isHidden }" role="status">{{ sentence }}</div>
</template>
