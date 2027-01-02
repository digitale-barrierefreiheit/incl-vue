<script setup lang="ts">
/**
 * Button above the areas of an app, which hides their names and shows them again. Whoever knows the symbols has more room
 * for the content then. CSS shows one of both labels, and the button itself only once a script answers it.
 */
import { useTooltips } from '../tooltips/use-tooltips.ts'
import { useColumnAnswer } from './column-answer.ts'

useColumnAnswer()
useTooltips()
</script>

<template>
  <button class="app-column-button" type="button">
    <span class="app-column-to-symbols">
      <span class="icon icon-column-narrow" aria-hidden="true"></span>
      Nur Symbole zeigen
    </span>
    <span class="app-column-to-names">
      <span class="icon icon-column-wide" aria-hidden="true"></span>
      <span class="visually-hidden">Namen zeigen</span>
    </span>
  </button>
</template>
