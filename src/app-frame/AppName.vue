<script setup lang="ts">
/**
 * Name of an app behind its signet, which leads to the overview.
 */
import DbfBadge from '../badges/DbfBadge.vue'
import DestinationLink from '../links/DestinationLink.vue'
import VersionedPicture from '../shared/VersionedPicture.vue'
import type { AppIdentity } from './app-identity.ts'

const { identity } = defineProps<{
  /** What the app says about itself. */
  identity: AppIdentity
}>()
</script>

<template>
  <DestinationLink class="app-name" :to="identity.to">
    <VersionedPicture :versions="identity.logo" alt="" :width="40" :height="40" loads-dark-later />
    <span v-if="identity.testEnvironment">
      {{ identity.name
      }}<DbfBadge type="emphasis">Test<span class="word-joint"></span>umgebung</DbfBadge>
    </span>
    <template v-else>{{ identity.name }}</template>
  </DestinationLink>
</template>
