<script setup lang="ts">
/**
 * Page with a list that is too long for a single page. The app changes most of its pages where they are,
 * but builds the one anew that takes a moment until it has its articles.
 */
import { ARTICLES, findPage, LATE_PAGE, listArticles, PAGES } from '~/articles.ts'

definePageMeta({
  key: ({ path, query }) => (findPage(query.page) === LATE_PAGE ? `${path}/late` : path),
})

/**
 * Address of the page.
 */
const route = useRoute()

/**
 * Number of the page.
 */
const page = computed(() => findPage(route.query.page))

/**
 * What the page shows, for its titles.
 */
const place = computed(() => `Seite ${page.value} von ${PAGES}`)

useHead({ title: () => `Artikel, ${place.value}` })
if (import.meta.client && page.value === LATE_PAGE) {
  await new Promise((resolve) => setTimeout(resolve, 500))
}
</script>

<template>
  <h1>Artikel, {{ place }}</h1>
  <p>{{ ARTICLES }} Artikel, {{ place }}</p>
  <DbfLinkList>
    <li v-for="article in listArticles(page)" :key="article">
      <DbfLink :to="`/guide/zahlen?article=${article}`">Artikel {{ article }}</DbfLink>
    </li>
  </DbfLinkList>
  <DbfPagination
    label="Seiten der Artikel"
    :page
    :pages="PAGES"
    :to="(number) => `/articles?page=${number}`"
  />
</template>
