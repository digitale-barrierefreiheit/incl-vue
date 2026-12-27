<script setup lang="ts">
/**
 * Page with the dates that people have saved. A callout explains what is new, badges tell what has changed, and people
 * delete dates and take them back. Suggestions for further dates come later.
 */
import { useTooltips } from '@digitale-barrierefreiheit/vue'
import { SAVED_DATES, type SavedDate } from '../events.ts'

useHead({ title: 'Deine Termine' })
useTooltips()

/**
 * Whether the callout is there.
 */
const showsNews = ref(true)

/**
 * How the page shows the dates.
 */
const view = ref('list')

/**
 * Ids of the dates that people have deleted.
 */
const deletedIds = ref<string[]>([])

/**
 * Suggestions, which only the browser loads.
 */
const {
  data: suggestions,
  pending: isLoading,
  refresh,
} = useFetch('/api/suggestions', { server: false, lazy: true })

/**
 * Takes a date back and goes to its title.
 *
 * @param date - Date that people have deleted.
 */
async function restore(date: SavedDate): Promise<void> {
  deletedIds.value = deletedIds.value.filter((id) => id !== date.id)
  await nextTick()
  document.getElementById(date.id)?.focus()
}
</script>

<template>
  <h1>Deine Termine</h1>
  <p>
    <DbfLink to="/">
      <span class="icon icon-home" aria-hidden="true"></span
      ><span class="visually-hidden">Startseite</span>
    </DbfLink>
  </p>
  <DbfCallout v-model:open="showsNews">
    <strong>Neu:</strong> Du kannst dir die Termine jetzt auch als Kalender ansehen.
  </DbfCallout>
  <DbfSegmentedButton v-model="view" legend="Termine zeigen als">
    <DbfSegment value="list">Liste</DbfSegment>
    <DbfSegment value="calendar">Kalender</DbfSegment>
  </DbfSegmentedButton>
  <h2>Gespeicherte Termine</h2>
  <ul class="stack" role="list">
    <li v-for="date in SAVED_DATES" :key="date.id">
      <DbfNotice
        v-if="deletedIds.includes(date.id)"
        type="success"
        :heading-level="3"
        takes-focus
        :title="`Der Termin „${date.title}“ ist gelöscht.`"
      >
        Er liegt noch 30 Tage im Papierkorb.
        <template #actions>
          <DbfButton variant="secondary" @click="restore(date)">Rückgängig machen</DbfButton>
        </template>
      </DbfNotice>
      <div v-else class="actions">
        <DbfLink :id="date.id" :to="`/events?date=${date.id}`">
          {{ date.title }}<DbfBadge v-if="date.change" type="emphasis">{{ date.change }}</DbfBadge>
        </DbfLink>
        <DbfButton
          variant="quiet"
          :aria-label="`${date.title} löschen`"
          @click="deletedIds.push(date.id)"
        >
          Löschen
        </DbfButton>
      </div>
    </li>
  </ul>
  <h2>Vorschläge für dich</h2>
  <DbfLoading
    :loading="isLoading"
    label="Die Vorschläge werden geladen."
    loaded-label="Die Vorschläge sind geladen."
  />
  <ul v-if="suggestions">
    <li v-for="suggestion in suggestions" :key="suggestion">{{ suggestion }}</li>
  </ul>
  <div class="actions">
    <DbfButton variant="secondary" @click="refresh()">Aktualisieren</DbfButton>
  </div>
</template>
