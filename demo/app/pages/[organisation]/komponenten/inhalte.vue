<script setup lang="ts">
/**
 * What people read or look at, and what leads them to more of it.
 */
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import { HEIGHTS, JOURNEY } from '../../../showcase/drawings.ts'
import EventList from '../../../showcase/EventList.vue'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'

definePageMeta({ title: 'Inhalte' })

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress().value

/**
 * Drawings of cards and entries.
 */
const [sun, mountains, house] = JOURNEY

/**
 * What an association does, on cards that lead nowhere.
 */
const TASKS = [
  { title: 'Aufklären', text: 'Wir zeigen, welche Barrieren es gibt.' },
  { title: 'Beraten', text: 'Wir helfen dir, sie abzubauen.' },
  { title: 'Vernetzen', text: 'Wir bringen Menschen zusammen.' },
]
</script>

<template>
  <div class="app-head"><h1>Inhalte</h1></div>
  <ShowcaseEntry name="Card">
    <h3>Mit einem Link</h3>
    <DbfCardList>
      <DbfCard :to="`${home}/vorlagen`" :heading-level="4">
        <template #title>Vorlagen</template>
        <p>Eine Vorlage sagt dir, was du prüfst.</p>
      </DbfCard>
      <DbfCard :to="`${home}/berichte`" :heading-level="4">
        <template #title>Berichte</template>
        <p>Ein Bericht fasst alle Mängel einer Prüfung zusammen.</p>
      </DbfCard>
    </DbfCardList>
    <h3>Mit einem Bild</h3>
    <DbfCardList>
      <DbfCard :to="`${home}/komponenten/inhalte#carousel`" :image="mountains" :heading-level="4">
        <template #title>Zwei Berge</template>
        <p>Wir nehmen den linken.</p>
      </DbfCard>
      <DbfCard :to="`${home}/komponenten/inhalte#collection`" :image="house" :heading-level="4">
        <template #title>Ein Haus am See</template>
        <p>Hier schlafen wir.</p>
      </DbfCard>
    </DbfCardList>
    <h3>Zusammen und betont</h3>
    <DbfCardList joined>
      <DbfCard v-for="{ title, text } in TASKS" :key="title" emphasis :heading-level="4">
        <template #title>{{ title }}</template>
        <p>{{ text }}</p>
      </DbfCard>
    </DbfCardList>
  </ShowcaseEntry>
  <ShowcaseEntry name="Collection">
    <h3>Mit Bildern</h3>
    <DbfCollection type="pictures">
      <DbfCollectionItem
        :to="`${home}/komponenten/inhalte#carousel`"
        :image="sun"
        :heading-level="4"
        large
      >
        <template #title>Um sechs Uhr los</template>
        So früh war noch niemand am Strand. Nur ein Hund hat auf uns gewartet.
        <template #facts>
          <li><time datetime="2027-04-05">5.&nbsp;April 2027</time></li>
          <li>Reise</li>
        </template>
      </DbfCollectionItem>
      <DbfCollectionItem
        :to="`${home}/komponenten/inhalte#card`"
        :image="mountains"
        :heading-level="4"
      >
        <template #title>Der linke Berg</template>
        Er ist kleiner, aber auf ihm gibt es Kuchen.
        <template #facts>
          <li><time datetime="2027-04-01">1.&nbsp;April 2027</time></li>
          <li>Reise</li>
        </template>
      </DbfCollectionItem>
    </DbfCollection>
    <h3>Nach Datum</h3>
    <EventList :to="`${home}/pruefungen`" :heading-level="4" />
    <h3>Nur mit Wörtern</h3>
    <DbfCollection>
      <DbfCollectionItem :to="`${home}/vorlagen`" :heading-level="4">
        <template #title>Was hat sich in den WCAG 2.2 geändert?</template>
        Neun Kriterien sind neu, eines ist weggefallen.
      </DbfCollectionItem>
      <DbfCollectionItem :to="`${home}/berichte`" :heading-level="4">
        <template #title>So schreibst du einen guten Bericht</template>
        Sag zuerst, was gut klappt.
      </DbfCollectionItem>
    </DbfCollection>
  </ShowcaseEntry>
  <ShowcaseEntry name="Carousel">
    <h3>Eine Reise in fünf Bildern</h3>
    <DbfCarousel label="Eine Reise in fünf Bildern">
      <DbfCarouselItem v-for="{ caption, ...drawing } in JOURNEY" :key="caption" :caption>
        <img v-bind="drawing" />
      </DbfCarouselItem>
    </DbfCarousel>
    <h3>Hoch hinaus</h3>
    <DbfCarousel
      label="Hoch hinaus"
      arrows-beside
      item-label="Zeichnung"
      previous-label="Vorige Zeichnung"
      next-label="Nächste Zeichnung"
    >
      <DbfCarouselItem v-for="drawing in HEIGHTS" :key="drawing.src">
        <img v-bind="drawing" />
      </DbfCarouselItem>
    </DbfCarousel>
  </ShowcaseEntry>
  <ShowcaseEntry name="Description List">
    <h3>Untereinander</h3>
    <DbfDescriptionList>
      <DbfDescription name="Geprüft von">Kim Beispiel</DbfDescription>
      <DbfDescription name="Frist">2.&nbsp;April 2027</DbfDescription>
    </DbfDescriptionList>
    <h3>In Spalten</h3>
    <DbfDescriptionList columns>
      <DbfDescription name="Wann"
        ><strong>Dienstag, 4.&nbsp;Mai 2027</strong><br />18 bis 20&nbsp;Uhr</DbfDescription
      >
      <DbfDescription name="Wo"
        ><strong>Online</strong><br />Den Link bekommst du nach der Anmeldung.</DbfDescription
      >
      <DbfDescription name="Kosten"><strong>Keine</strong></DbfDescription>
    </DbfDescriptionList>
    <h3>Begriffe mit Erklärung</h3>
    <DbfDescriptionList terms>
      <DbfDescription name="Screenreader">
        Ein Programm, das vorliest, was auf dem Bildschirm steht.
      </DbfDescription>
      <DbfDescription name="Braillezeile">
        Ein Gerät, auf dem man mit den Fingern liest, was auf dem Bildschirm steht.
      </DbfDescription>
    </DbfDescriptionList>
  </ShowcaseEntry>
</template>
