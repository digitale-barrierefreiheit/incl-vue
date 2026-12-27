<script setup lang="ts">
/**
 * Page with every kind of carousel: with arrows on wide pictures and beside upright ones, with words on the buttons
 * below slides, and with cards, of which three all have room in a wide window.
 */
import { findTopic } from '../guide.ts'

useHead({ title: 'Bilder und Themen' })

/**
 * Picture of a journey.
 */
interface Picture {
  /** Name of its file. */
  name: string
  /** What the picture shows. */
  description: string
  /** What the picture does not show. */
  caption: string
}

/**
 * Slide of a talk. Its number is the name of its file.
 */
interface Slide {
  /** Title of the slide. */
  title: string
  /** Everything else that stands on it. */
  text: string
}

/**
 * Wide pictures. The caption of the fourth one ends with a link.
 */
const JOURNEY: Picture[] = [
  { name: 'sun', description: 'Die Sonne geht über dem Meer auf', caption: 'Tag 1: Um sechs los' },
  { name: 'mountains', description: 'Zwei Berge', caption: 'Tag 2: Wir nehmen den linken' },
  { name: 'house', description: 'Ein Haus mit rotem Dach', caption: 'Tag 3: Hier schlafen wir' },
  { name: 'boat', description: 'Ein Boot mit rotem Segel', caption: 'Tag 4: An Bord gibt es' },
  { name: 'tree', description: 'Ein großer Baum', caption: 'Tag 5: Pause im Schatten' },
]

/**
 * Upright pictures.
 */
const HEIGHTS: Omit<Picture, 'caption'>[] = [
  { name: 'balloon', description: 'Ein roter Ballon mit einem Korb' },
  { name: 'tower', description: 'Ein Turm mit spitzem Dach' },
  { name: 'flower', description: 'Eine gelbe Blume' },
]

/**
 * Slides, more than anyone would count dots.
 */
const SLIDES: Slide[] = [
  { title: 'Texte, die alle verstehen', text: 'Ein Vortrag in acht Folien' },
  { title: 'Kurze Sätze', text: 'Höchstens 15 Wörter' },
  { title: 'Bekannte Wörter', text: '„Handy“ statt „Endgerät“' },
  { title: 'Das Wichtigste zuerst', text: 'Gründe kommen danach' },
  { title: 'Aktive Verben', text: '„Ruf uns an“' },
  { title: 'Klare Überschriften', text: 'Sie sagen, was folgt' },
  { title: 'Listen statt Aufzählungen', text: 'Punkt für Punkt' },
  { title: 'Lass deinen Text lesen', text: 'Von Menschen, die ihn brauchen' },
]

/**
 * Pages of the guide to which cards lead.
 */
const TOPICS = ['kontraste', 'untertitel', 'einfache-sprache', 'zahlen', 'links'].map((slug) =>
  findTopic(slug)!,
)

/**
 * Cards that lead nowhere.
 */
const REASONS = ['Du lernst etwas.', 'Du triffst andere.', 'Du hilfst mit.']
</script>

<template>
  <h1>Bilder und Themen</h1>
  <h2>Eine Reise in fünf Bildern</h2>
  <DbfCarousel label="Eine Reise in fünf Bildern">
    <DbfCarouselItem v-for="{ name, description, caption } in JOURNEY" :key="name" :caption>
      <img :src="`/pictures/${name}.svg`" :alt="description" width="1600" height="900" />
      <template v-if="name === 'boat'" #caption>
        {{ caption }} <DbfLink to="/guide/gebaerdensprache">Gebärdensprache</DbfLink>
      </template>
    </DbfCarouselItem>
  </DbfCarousel>
  <h2>Hoch hinaus</h2>
  <DbfCarousel
    label="Hoch hinaus"
    arrows-beside
    item-label="Zeichnung"
    previous-label="Vorige Zeichnung"
    next-label="Nächste Zeichnung"
  >
    <DbfCarouselItem v-for="{ name, description } in HEIGHTS" :key="name">
      <img :src="`/pictures/${name}.svg`" :alt="description" width="900" height="1200" />
    </DbfCarouselItem>
  </DbfCarousel>
  <h2>Folien des Vortrags</h2>
  <p>Alle Wörter der Folien stehen unter den Bildern auch als Text.</p>
  <DbfCarousel
    label="Folien des Vortrags"
    words
    item-label="Folie"
    previous-label="Vorige Folie"
    next-label="Nächste Folie"
  >
    <DbfCarouselItem v-for="({ title }, index) in SLIDES" :key="title">
      <img :src="`/slides/${index + 1}.svg`" :alt="title" width="1280" height="720" />
    </DbfCarouselItem>
  </DbfCarousel>
  <DbfDisclosure title="Text aller Folien">
    <ol>
      <li v-for="{ title, text } in SLIDES" :key="title">{{ title }}. {{ text }}</li>
    </ol>
  </DbfDisclosure>
  <h2>Themen im Ratgeber</h2>
  <DbfCarousel
    label="Themen im Ratgeber"
    item-label="Thema"
    previous-label="Voriges Thema"
    next-label="Nächstes Thema"
  >
    <DbfCard
      v-for="{ slug, title } in TOPICS"
      :key="slug"
      :to="`/guide/${slug}`"
      :heading-level="3"
    >
      <template #title>{{ title }}</template>
      <p>Was Menschen brauchen und was du dafür tun kannst.</p>
    </DbfCard>
  </DbfCarousel>
  <DbfLinkList>
    <li><DbfLink to="/guide">Alle Themen</DbfLink></li>
  </DbfLinkList>
  <h2>Drei Gründe mitzumachen</h2>
  <DbfCarousel
    label="Drei Gründe mitzumachen"
    item-label="Grund"
    previous-label="Voriger Grund"
    next-label="Nächster Grund"
  >
    <DbfCard v-for="(reason, index) in REASONS" :key="reason" :heading-level="3">
      <template #title>Grund {{ index + 1 }}</template>
      <p>{{ reason }}</p>
    </DbfCard>
  </DbfCarousel>
  <p>Fragen beantworten wir gern.</p>
</template>
