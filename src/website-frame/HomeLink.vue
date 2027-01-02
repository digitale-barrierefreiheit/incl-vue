<script setup lang="ts">
/**
 * Logo of a website, which leads to its home page.
 */
import DestinationLink from '../links/DestinationLink.vue'
import type { PictureVersions } from '../shared/picture.ts'
import VersionedPicture from '../shared/VersionedPicture.vue'

const {
  logo,
  name,
  loadsDarkLater = false,
} = defineProps<{
  /** Addresses of both versions of the logo. */
  logo: PictureVersions
  /** Name in the logo, for people who do not see it. */
  name: string
  /** Width of the logo in pixels. */
  width: number
  /** Height of the logo in pixels. */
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
  <DestinationLink to="/">
    <VersionedPicture
      :versions="logo"
      :alt="`${name} – Startseite`"
      :width
      :height
      :loads-dark-later
    />
  </DestinationLink>
</template>
