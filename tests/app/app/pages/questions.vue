<script setup lang="ts">
/**
 * Page with everything that unfolds: an accordion with one open section, one with several, and a
 * disclosure on its own.
 */
useHead({ title: 'Fragen' })

/**
 * Number of paragraphs in a long answer.
 */
const PARAGRAPHS = 20
</script>

<template>
  <h1>Fragen</h1>
  <p>
    Zuerst klären wir die
    <DbfLink to="#sprachen">Sprachen</DbfLink>, danach alles andere.
  </p>
  <DbfAccordion :heading-level="2">
    <DbfDisclosure title="Wer darf mitmachen?">
      <p v-for="paragraph in PARAGRAPHS" :key="paragraph">Alle dürfen mitmachen.</p>
    </DbfDisclosure>
    <DbfDisclosure title="Wie lange dauert es?">
      <p>Es dauert eine Stunde.</p>
    </DbfDisclosure>
    <DbfDisclosure id="sprachen" title="Welche Sprachen sprecht ihr?">
      <p>Wir sprechen Deutsch und Gebärdensprache.</p>
    </DbfDisclosure>
  </DbfAccordion>
  <h2>Anreise</h2>
  <DbfAccordion :heading-level="3" multiple icons-at-end>
    <DbfDisclosure title="Gibt es einen Aufzug?" open><p>Ja, am Eingang.</p></DbfDisclosure>
    <DbfDisclosure title="Gibt es Parkplätze?"><p>Ja, im Hof.</p></DbfDisclosure>
  </DbfAccordion>
  <DbfDisclosure title="Was ist eine Induktionsschleife?">
    <p>Sie überträgt den Ton direkt in Hörgeräte.</p>
  </DbfDisclosure>
</template>
