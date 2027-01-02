<script setup lang="ts">
/**
 * List of events on a website.
 */
import EventList from '../../showcase/EventList.vue'

definePageMeta({ layout: 'website' })

useHead({ title: 'Termine' })
</script>

<template>
  <div class="page-head">
    <h1>Termine</h1>
    <p class="lead">Kurse, Gespräche und Treffen.</p>
  </div>
  <div class="section page-content">
    <EventList to="/website" :heading-level="2" />
  </div>
</template>
