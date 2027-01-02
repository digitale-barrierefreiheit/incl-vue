<script setup lang="ts">
/**
 * Page of a small website about one event, with facts side by side, facts that people change, terms with an explanation,
 * and cards with pictures.
 */
import { POSTS, showPicture, writeDay } from '../posts.ts'

definePageMeta({ layout: 'small-website' })
useHead({ title: 'Websites mit der Tastatur bedienen' })
</script>

<template>
  <div class="page-head">
    <h1>Websites mit der Tastatur bedienen</h1>
    <p class="lead">Ein Abend zum Ausprobieren, ohne Vorkenntnisse.</p>
  </div>
  <div class="section page-content page-parts">
    <section>
      <h2>Das Wichtigste</h2>
      <DbfDescriptionList columns>
        <DbfDescription name="Wann">
          <strong>Freitag, 9. April 2027</strong><br />17 bis 19&nbsp;Uhr
        </DbfDescription>
        <DbfDescription name="Wo"><strong>Online</strong></DbfDescription>
        <DbfDescription name="Kosten"><strong>Keine</strong></DbfDescription>
      </DbfDescriptionList>
    </section>
    <section class="split">
      <h2>Deine Anmeldung</h2>
      <DbfDescriptionList>
        <DbfDescription name="Dein Name">
          Kim Beispiel
          <template #change><DbfLink to="/form">Namen ändern</DbfLink></template>
        </DbfDescription>
        <DbfDescription name="Fragen beantwortet" only-link>
          <DbfLink to="tel:+4991112345">0911 12345</DbfLink>
        </DbfDescription>
      </DbfDescriptionList>
    </section>
    <section class="split">
      <h2>Was die Wörter heißen</h2>
      <DbfDescriptionList terms>
        <DbfDescription>
          <template #name><span lang="en">Skip Link</span></template>
          Ein Link, der am Header vorbei zum Inhalt führt.
        </DbfDescription>
        <DbfDescription name="Fokus"
          >Zeigt, welches Element die Tastatur gerade bedient.</DbfDescription
        >
      </DbfDescriptionList>
    </section>
    <section>
      <h2>Lies dich ein</h2>
      <DbfCardList>
        <DbfCard
          v-for="post in POSTS"
          :key="post.title"
          to="/post"
          :heading-level="3"
          :image="showPicture(post)"
        >
          <template #title>{{ post.title }}</template>
          <p>{{ post.summary }}</p>
          <template #facts>
            <li>
              <time :datetime="post.date">{{ writeDay(post.date) }}</time>
            </li>
          </template>
        </DbfCard>
      </DbfCardList>
    </section>
  </div>
</template>
