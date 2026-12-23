<script setup lang="ts">
/**
 * Page of the guide about one topic. Its sections are longer than a window.
 */
import { findTopic, LATE_TOPIC } from '~/guide.ts'

/**
 * Topic of the page.
 */
const topic = findTopic(useRoute().params.topic)
if (!topic) throw createError({ statusCode: 404, statusMessage: 'Dieses Thema gibt es nicht.' })

/**
 * Number of paragraphs in every section.
 */
const PARAGRAPHS = 12

useHead({ title: topic.title })
if (import.meta.client && topic.slug === LATE_TOPIC) {
  await new Promise((resolve) => setTimeout(resolve, 500))
}
</script>

<template>
  <h1>{{ topic.title }}</h1>
  <DbfNavigation label="Auf dieser Seite" secondary>
    <DbfNavigationList title="Auf dieser Seite">
      <DbfNavigationLink to="#warum">Warum</DbfNavigationLink>
      <DbfNavigationLink to="#wie">
        Wie
        <template #children>
          <DbfNavigationLink to="#beispiel">Beispiel</DbfNavigationLink>
        </template>
      </DbfNavigationLink>
      <DbfNavigationLink to="#quellen">Quellen</DbfNavigationLink>
    </DbfNavigationList>
  </DbfNavigation>
  <h2 id="warum">Warum</h2>
  <p v-for="paragraph in PARAGRAPHS" :key="paragraph">Viele Menschen brauchen es jeden Tag.</p>
  <section id="wie" class="stack">
    <h2>Wie</h2>
    <p v-for="paragraph in PARAGRAPHS" :key="paragraph">Es geht mit wenig Aufwand.</p>
    <h3 id="beispiel">Beispiel</h3>
    <p v-for="paragraph in PARAGRAPHS" :key="paragraph">So sieht es aus.</p>
    <p>Mehr dazu steht unter <DbfLink to="/guide/untertitel">Untertitel</DbfLink>.</p>
  </section>
  <h2 id="quellen">Quellen</h2>
  <p>Das W3C hat alles aufgeschrieben.</p>
</template>
