<script setup lang="ts">
/**
 * Badge with a number right behind a name, for how much waits for someone, such as unread messages. Leave no space
 * and no line break before it. Let the number rise only on the next page, so that nothing moves while people read.
 */
import { shallowRef, watch } from 'vue'
import { useRoutedApp } from '../shared/app-router.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import BadgeSeparator from './BadgeSeparator.vue'

defineOptions({ inheritAttrs: false })

const {
  count,
  hiddenText,
  quiet = false,
} = defineProps<
  ElementAttributes & {
    /** The number. Without anything to count the component shows nothing. */
    count: number
    /** Word that tells screen readers what the number counts, such as „neue“. */
    hiddenText: string
    /**
     * Whether the badge is dark blue instead of yellow, because several entries nearly always have one.
     *
     * @default false
     */
    quiet?: boolean
  }
>()

/**
 * App with the router that opens the next page.
 */
const app = useRoutedApp()

/**
 * Whether the place of the badge stays free although nothing is left. The other entries would move otherwise.
 */
const keepsPlace = shallowRef(false)

watch(
  () => count,
  () => {
    keepsPlace.value = true
  },
)
watch(
  () => app.$route?.path,
  () => {
    keepsPlace.value = false
  },
)
</script>

<template>
  <template v-if="count > 0 || keepsPlace">
    <BadgeSeparator />
    <span v-bind="$attrs" class="badge-count" :class="{ 'badge-count-quiet': quiet }">
      <template v-if="count > 0">
        {{ count }}<span class="visually-hidden">&nbsp;{{ hiddenText }}</span>
      </template>
    </span>
  </template>
</template>
