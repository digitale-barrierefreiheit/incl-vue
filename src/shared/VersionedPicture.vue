<script setup lang="ts">
/**
 * Picture in two versions, such as a logo. The CSS of the design system shows the one that fits the colors of the page, on
 * paper always the light one. A `<picture>` would only ask the device, and not know what people have chosen on the page.
 */
import type { PictureVersions } from './picture.ts'

const {
  versions,
  alt,
  width,
  height,
  loadsDarkLater = false,
} = defineProps<{
  /** Addresses of both versions. */
  versions: PictureVersions
  /** What the picture says, or an empty text beside words that say it already. */
  alt: string
  /** Width of the picture in pixels. */
  width: number
  /** Height of the picture in pixels. */
  height: number
  /**
   * Whether the browser loads the version for dark surfaces only when somebody sees it.
   *
   * @default false
   */
  loadsDarkLater?: boolean
}>()
</script>

<template>
  <img class="in-light-mode" :src="versions.light" :alt :width :height />
  <img
    class="in-dark-mode"
    :src="versions.dark"
    :alt
    :width
    :height
    :loading="loadsDarkLater ? 'lazy' : undefined"
  />
</template>
