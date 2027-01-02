<script setup lang="ts">
/**
 * What shows only a part of itself until people open more.
 */
import { useOrganisationAddress } from '../../../organisations/use-organisation-address.ts'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'

definePageMeta({ title: 'Zum Aufklappen' })

/**
 * Question with its answer.
 */
interface Question {
  /** The question. */
  title: string
  /** The answer. */
  answer: string
}

/**
 * Questions that all accordions show, so that people can compare them.
 */
const QUESTIONS: Question[] = [
  {
    title: 'Wem helfen Untertitel?',
    answer: 'Allen, die nicht gut hören oder den Ton gerade nicht einschalten können.',
  },
  {
    title: 'Was ist eine Audiodeskription?',
    answer: 'Eine Stimme beschreibt in den Sprechpausen, was im Bild zu sehen ist.',
  },
  {
    title: 'Wozu dient ein Transkript?',
    answer: 'Darin steht alles zum Nachlesen, was man im Video hört und sieht.',
  },
]

/**
 * Variants of an accordion with the sentence that says what is special about them.
 */
const ACCORDIONS = [
  { title: 'Nur ein Bereich ist offen', multiple: false, iconsAtEnd: false },
  { title: 'Mehrere dürfen offen sein', multiple: true, iconsAtEnd: false },
  { title: 'Die Symbole stehen am Ende', multiple: false, iconsAtEnd: true },
]

/**
 * Variants of a tree.
 */
const TREES = [
  { title: 'Mit Winkeln', triangles: false },
  { title: 'Mit Dreiecken (nicht empfohlen)', triangles: true },
]

/**
 * Address of the organisation.
 */
const home = useOrganisationAddress().value
</script>

<template>
  <div class="app-head"><h1>Zum Aufklappen</h1></div>
  <ShowcaseEntry name="Disclosure">
    <DbfDisclosure title="So liest du das Ergebnis">
      <p>„Hoch“ heißt: Manche Menschen kommen an dieser Stelle nicht weiter.</p>
    </DbfDisclosure>
  </ShowcaseEntry>
  <ShowcaseEntry name="Accordion">
    <template v-for="{ title, multiple, iconsAtEnd } in ACCORDIONS" :key="title">
      <h3>{{ title }}</h3>
      <DbfAccordion :heading-level="4" :multiple :icons-at-end="iconsAtEnd">
        <DbfDisclosure
          v-for="(question, index) in QUESTIONS"
          :key="question.title"
          :title="question.title"
          :open="index === 0"
        >
          <p>{{ question.answer }}</p>
        </DbfDisclosure>
      </DbfAccordion>
    </template>
  </ShowcaseEntry>
  <ShowcaseEntry name="Tabs">
    <h3>Mehr Kontrast einstellen</h3>
    <DbfTabs label="Dein Gerät" :heading-level="4">
      <DbfTab id="kontrast-windows" label="Windows" title="Mehr Kontrast mit Windows">
        <p>Öffne die Einstellungen, dann „Barrierefreiheit“ und „Kontrastdesigns“.</p>
      </DbfTab>
      <DbfTab id="kontrast-mac" label="Mac" title="Mehr Kontrast auf dem Mac">
        <p>Öffne die Systemeinstellungen, dann „Bedienungshilfen“ und „Anzeige“.</p>
      </DbfTab>
      <DbfTab id="kontrast-android" label="Android" title="Mehr Kontrast auf Android">
        <p>Öffne die Einstellungen, dann „Bedienungshilfen“.</p>
      </DbfTab>
    </DbfTabs>
  </ShowcaseEntry>
  <ShowcaseEntry name="Tree">
    <template v-for="{ title, triangles } in TREES" :key="title">
      <h3>{{ title }}</h3>
      <DbfTree :triangles>
        <DbfTreeBranch title="Prüfbuch" :open="true">
          <DbfTreeLink :to="`${home}/pruefungen`">Prüfungen</DbfTreeLink>
          <DbfTreeLink :to="`${home}/maengel`">Mängel</DbfTreeLink>
        </DbfTreeBranch>
        <DbfTreeBranch title="Komponenten">
          <DbfTreeLink :to="`${home}/komponenten/felder`">Felder</DbfTreeLink>
          <DbfTreeLink :to="`${home}/komponenten/tabellen`">Tabellen</DbfTreeLink>
        </DbfTreeBranch>
      </DbfTree>
    </template>
  </ShowcaseEntry>
</template>
