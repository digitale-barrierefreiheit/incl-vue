<script setup lang="ts">
/**
 * Directory of all components.
 */
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { TOPICS } from '../../../showcase/topics.ts'

definePageMeta({ title: 'Komponenten' })

/**
 * Address of this page.
 */
const path = `${useOrganisationAddress().value}/komponenten`
</script>

<template>
  <div class="app-head"><h1>Komponenten</h1></div>
  <p>
    Hier siehst du jede Komponente in ihren Varianten und Zuständen. Wofür sie da ist, steht im
    Handbuch.
  </p>
  <dl class="entry-list">
    <div v-for="topic in TOPICS" :key="topic.path">
      <dt>
        <DbfLink :to="`${path}/${topic.path}`">{{ topic.title }}</DbfLink>
      </dt>
      <dd lang="en">{{ topic.components.join(', ') }}</dd>
    </div>
  </dl>
</template>
