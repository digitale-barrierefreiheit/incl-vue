<script setup lang="ts">
/**
 * First page of the guide, which lists its topics.
 */
import { CHAPTERS } from '~/guide.ts'

useHead({ title: 'Ratgeber' })
</script>

<template>
  <h1>Ratgeber</h1>
  <template v-for="{ title, topics } in CHAPTERS" :key="title">
    <h2>{{ title }}</h2>
    <DbfLinkList>
      <li v-for="topic in topics" :key="topic.slug">
        <DbfLink :to="`/guide/${topic.slug}`">{{ topic.title }}</DbfLink>
      </li>
    </DbfLinkList>
  </template>
</template>
