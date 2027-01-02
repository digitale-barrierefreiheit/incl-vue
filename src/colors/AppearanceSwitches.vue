<script setup lang="ts">
/**
 * What people choose about the colors of a page: the switch for light and dark mode, and right beside it the button for
 * more contrast.
 */
import ContrastButton from './ContrastButton.vue'
import DbfColorSchemeSwitch from './DbfColorSchemeSwitch.vue'

const { place, hideColorSchemeSwitch = false } = defineProps<{
  /**
   * Where both stand. In the strip above a page there is only room for symbols, in a menu for words, and the column of an
   * app shows the one or the other.
   */
  place: 'strip' | 'menu' | 'column'
  /**
   * Whether the switch is missing, because the website has no dark mode.
   *
   * @default false
   */
  hideColorSchemeSwitch?: boolean
}>()

/**
 * What the button for more contrast shows at each place.
 */
const BUTTON_FORMS = { strip: 'symbol', menu: 'words', column: 'both' } as const
</script>

<template>
  <div class="appearance">
    <DbfColorSchemeSwitch v-if="!hideColorSchemeSwitch" :hide-legend="place === 'strip'" />
    <ContrastButton :shows="BUTTON_FORMS[place]" />
  </div>
</template>
