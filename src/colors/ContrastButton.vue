<script setup lang="ts">
/**
 * Button for more contrast, in every form that a place on the page needs: with words, with a symbol, or with both.
 */
import { onMounted, ref } from 'vue'
import { switchOnEnter } from '../choices/enter-key.ts'
import { ControlLabel } from '../shared/ControlLabel.ts'
import { useTooltips } from '../tooltips/use-tooltips.ts'
import { useContrast } from './contrast.ts'

const { shows } = defineProps<{
  /**
   * What the button shows. Beside each other, symbol and words keep their own elements: in the column of an app, a wide
   * window shows only the symbol.
   */
  shows: 'words' | 'symbol' | 'both'
}>()

/**
 * The choice that all buttons of the page share.
 */
const { isMoreContrast, followStoredChoice } = useContrast()

/**
 * Whether the button knows what people have chosen before. Until then it only keeps its place.
 */
const isReady = ref(false)

useTooltips()
onMounted(() => {
  followStoredChoice()
  isReady.value = true
})
</script>

<template>
  <label class="toggle-button contrast-switch" :data-has-script="isReady ? '' : undefined">
    <input
      v-model="isMoreContrast"
      class="toggle-button-control"
      type="checkbox"
      @keydown="switchOnEnter"
    />
    <span v-if="shows !== 'words'" class="icon icon-contrast" aria-hidden="true"></span>
    <span v-if="shows === 'both'">Mehr Kontrast</span>
    <ControlLabel v-else :visually-hidden="shows === 'symbol'">Mehr Kontrast</ControlLabel>
  </label>
</template>
