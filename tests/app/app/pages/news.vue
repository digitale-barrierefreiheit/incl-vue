<script setup lang="ts">
/**
 * Page of a website with lists that grow: posts with pictures, of which the newest one is large, events by their day, and
 * projects with nothing but words.
 */
import { POSTS, showPicture, writeDay } from '../posts.ts'

definePageMeta({ layout: 'website' })
useHead({ title: 'Neuigkeiten' })
</script>

<template>
  <div class="page-head">
    <h1>Neuigkeiten</h1>
    <p class="lead">Was uns beschäftigt und wo du uns triffst.</p>
  </div>
  <div class="section page-content page-parts">
    <section>
      <h2>Beiträge</h2>
      <DbfCollection type="pictures">
        <DbfCollectionItem
          v-for="(post, index) in POSTS"
          :key="post.title"
          :to="`/post?title=${index + 1}`"
          :heading-level="3"
          :image="showPicture(post)"
          :large="index === 0"
        >
          <template #title>{{ post.title }}</template>
          {{ post.summary }}
          <template #facts>
            <li>
              <time :datetime="post.date">{{ writeDay(post.date) }}</time>
            </li>
            <li>Grundlagen</li>
          </template>
        </DbfCollectionItem>
      </DbfCollection>
    </section>
    <section>
      <h2>Termine</h2>
      <DbfCollection type="date">
        <DbfCollectionItem to="/evening" :heading-level="3" date="2027-04-09T17:00+02:00">
          <template #title>Websites mit der Tastatur bedienen</template>
          Ein Abend zum Ausprobieren, ohne Vorkenntnisse.
          <template #facts>
            <li><span class="icon icon-time" aria-hidden="true"></span>17 bis 19&nbsp;Uhr</li>
            <li><span class="icon icon-location" aria-hidden="true"></span>Online</li>
          </template>
        </DbfCollectionItem>
        <DbfCollectionItem to="/events" :heading-level="3" date="2027-04-24" sign-in-required>
          <template #title>Offenes Treffen<DbfBadge>Abgesagt</DbfBadge></template>
        </DbfCollectionItem>
      </DbfCollection>
    </section>
    <section>
      <h2>Projekte</h2>
      <DbfCollection>
        <DbfCollectionItem to="/guide" :heading-level="3">
          <template #title>Ratgeber für Vereine</template>
          Was jeder Verein selbst tun kann.
        </DbfCollectionItem>
      </DbfCollection>
    </section>
  </div>
</template>
