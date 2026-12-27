<script setup lang="ts">
/**
 * Page with an upload, which people start and stop, and with the two looks of a goal.
 */
useHead({ title: 'Fortschritt' })

/**
 * Size of the file in megabytes.
 */
const FILE_SIZE = 20

/**
 * Time in milliseconds that one megabyte takes.
 */
const MEGABYTE_TIME = 50

/**
 * How many megabytes have arrived.
 */
const uploaded = ref(0)

/**
 * Whether the upload is going on.
 */
const isUploading = ref(false)

/**
 * Whether the whole file has arrived.
 */
const isUploaded = computed(() => uploaded.value === FILE_SIZE)

/**
 * Timer that lets the next megabyte arrive.
 */
let timer: ReturnType<typeof setInterval> | undefined

/**
 * Stops the upload.
 */
function stop(): void {
  clearInterval(timer)
  isUploading.value = false
}

/**
 * Starts the upload.
 */
function upload(): void {
  uploaded.value = 0
  isUploading.value = true
  timer = setInterval(() => {
    uploaded.value += 1
    if (isUploaded.value) stop()
  }, MEGABYTE_TIME)
}

onBeforeUnmount(stop)
</script>

<template>
  <h1>Fortschritt</h1>
  <h2>Unterlagen</h2>
  <DbfProgress
    :running="isUploading"
    label="Protokoll.pdf wird hochgeladen"
    :value="uploaded"
    :max="FILE_SIZE"
    :value-text="`${uploaded} von ${FILE_SIZE} MB`"
    done-label="Protokoll.pdf ist hochgeladen."
    cancellable
    @cancel="stop"
  >
    <p v-if="isUploaded"><DbfLink to="/files">Protokoll.pdf ansehen</DbfLink></p>
    <div v-else class="actions"><DbfButton @click="upload">Hochladen</DbfButton></div>
  </DbfProgress>
  <h2>Spenden</h2>
  <DbfGoal :reached="4300" :target="5000">
    <template #value>4.300 €</template>
    von 5.000 € für die Rampe am Nachbarschaftshaus
  </DbfGoal>
  <DbfGoal :reached="75" :target="120" ring>
    <template #value>75</template>
    von 120 Mitgliedern haben abgestimmt
  </DbfGoal>
</template>
