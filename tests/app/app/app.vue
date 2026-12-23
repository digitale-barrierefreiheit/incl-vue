<script setup lang="ts">
/**
 * Frame of the test app: a header with the navigation, the content of the page and a footer. The guide
 * also has a column with its chapters. The navigation moves the focus to every new page, so the frame
 * leaves out `<NuxtRouteAnnouncer>`, which would read out the title a second time.
 */
import { CHAPTERS, findTopic } from './guide.ts'

/**
 * Page that the app shows.
 */
const route = useRoute()

/**
 * Whether the page belongs to the guide.
 */
const isGuide = computed(() => route.path.startsWith('/guide'))

/**
 * Title of the page in the guide, if it is one.
 */
const topicTitle = computed(() => findTopic(route.params.topic)?.title)
</script>

<template>
  <DbfSkipLink to="#inhalt" />
  <header class="page-content">
    <DbfNavigation label="Bereiche" row menu-title="Menü">
      <DbfNavigationList>
        <DbfNavigationLink to="/">Wege</DbfNavigationLink>
        <DbfNavigationLink to="/actions">Aktionen</DbfNavigationLink>
        <DbfNavigationLink to="/guide">Ratgeber</DbfNavigationLink>
        <DbfNavigationLink to="/questions">Fragen</DbfNavigationLink>
        <DbfNavigationLink to="/settings" sign-in-required>Einstellungen</DbfNavigationLink>
        <li><DbfCallToAction to="/form">Melde dich an</DbfCallToAction></li>
      </DbfNavigationList>
    </DbfNavigation>
  </header>
  <div v-if="topicTitle" class="page-content">
    <DbfBreadcrumbs
      :steps="[
        { text: 'Startseite', to: '/' },
        { text: 'Ratgeber', to: '/guide' },
      ]"
      :current-page="topicTitle"
    />
  </div>
  <div class="page-content" :class="{ guide: isGuide }">
    <DbfNavigation v-if="isGuide" label="Kapitel" secondary menu-title="Kapitel">
      <DbfNavigationList>
        <DbfNavigationLink to="/guide">Alle Themen</DbfNavigationLink>
      </DbfNavigationList>
      <DbfNavigationGroup v-for="{ title, topics } in CHAPTERS" :key="title" :title>
        <DbfNavigationLink v-for="topic in topics" :key="topic.slug" :to="`/guide/${topic.slug}`">
          {{ topic.title }}
        </DbfNavigationLink>
      </DbfNavigationGroup>
    </DbfNavigation>
    <main id="inhalt" class="stack" tabindex="-1">
      <NuxtPage />
    </main>
  </div>
  <footer class="page-content">
    <DbfNavigation label="Rechtliches" row secondary>
      <DbfNavigationList>
        <DbfNavigationLink to="/notifications">Benachrichtigungen</DbfNavigationLink>
        <DbfNavigationLink to="https://digitale-barrierefreiheit.org/legal-notice">
          Impressum
        </DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>
  </footer>
</template>
