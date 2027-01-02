<script setup lang="ts">
/**
 * Switch for light and dark mode: three symbols, one of them for the setting of the device. The header and the frame of an
 * app have it already; an app needs it only for another place, such as a page with settings.
 */
import { computed, onMounted, ref, useId } from 'vue'
import DbfSegment from '../choices/DbfSegment.vue'
import { shareRadioChoices } from '../choices/radio-choices.ts'
import { useColorScheme } from './color-scheme.ts'
import type { ColorScheme } from './page-colors.ts'

const { legend = 'Darstellung', hideLegend = false } = defineProps<{
  /**
   * What people choose.
   *
   * @default 'Darstellung'
   */
  legend?: string
  /**
   * Whether only screen readers read the legend, because it is clear from the context.
   *
   * @default false
   */
  hideLegend?: boolean
}>()

/**
 * Everything that people can choose: the mode, its symbol and its name.
 */
const CHOICES: readonly (readonly [scheme: ColorScheme, icon: string, name: string])[] = [
  ['light', 'color-scheme-light', 'Hell'],
  ['auto', 'color-scheme-device', 'Wie dein Gerät'],
  ['dark', 'color-scheme-dark', 'Dunkel'],
]

/**
 * The choice that all switches of the page share, and when the colors follow it.
 */
const { choice, choose, followStoredChoice, holdKey, releaseKey, releaseKeysOnLeaving } =
  useColorScheme()

/**
 * Whether the switch knows what people have chosen before. Until then it only keeps its place.
 */
const isReady = ref(false)

shareRadioChoices({
  name: ref(useId()),
  chosenValue: computed({
    get: () => choice.value,
    set: (scheme) => choose(scheme as ColorScheme),
  }),
})

onMounted(() => {
  followStoredChoice()
  isReady.value = true
})
</script>

<template>
  <fieldset
    class="segmented-button color-scheme-switch"
    role="radiogroup"
    :data-has-script="isReady ? '' : undefined"
    @keydown="holdKey"
    @keyup="releaseKey"
    @focusout="releaseKeysOnLeaving"
  >
    <legend :class="{ 'visually-hidden': hideLegend }">{{ legend }}</legend>
    <DbfSegment
      v-for="[scheme, icon, name] in CHOICES"
      :key="scheme"
      :value="scheme"
      :icon
      hide-label
    >
      {{ name }}
    </DbfSegment>
  </fieldset>
</template>
