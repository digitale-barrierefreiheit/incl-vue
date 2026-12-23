<script setup lang="ts">
/**
 * Page with the same instructions for several devices, of which people need only those for their own one.
 */
useHead({ title: 'Mehr Kontrast' })

/**
 * Device for which there are instructions.
 */
interface Device {
  /** Id of its section. */
  id: string
  /** Its name. */
  name: string
  /** Title of its section. */
  title: string
}

/**
 * Devices from the most frequent one on.
 */
const DEVICES: Device[] = [
  { id: 'mac', name: 'Mac', title: 'Mehr Kontrast auf dem Mac' },
  { id: 'iphone', name: 'iPhone', title: 'Mehr Kontrast auf dem iPhone' },
  { id: 'android', name: 'Android', title: 'Mehr Kontrast auf Android' },
  { id: 'windows', name: 'Windows', title: 'Mehr Kontrast unter Windows' },
]

/**
 * How many steps the instructions for every device have.
 */
const STEPS = 9

/**
 * Id of the section that people have chosen.
 */
const chosenId = ref<string>()

/**
 * Name of the device that people have chosen.
 */
const chosenName = computed(() => DEVICES.find(({ id }) => id === chosenId.value)?.name)
</script>

<template>
  <h1>Mehr Kontrast</h1>
  <p>
    Mit mehr Kontrast erkennst du Texte leichter. Auf dem iPhone kannst du auch
    <DbfLink to="#schrift">die Schrift vergrößern</DbfLink>.
  </p>
  <h2>Mehr Kontrast einstellen</h2>
  <DbfTabs v-model="chosenId" label="Dein Gerät" :heading-level="3">
    <DbfTab v-for="{ id, name, title } in DEVICES" :id :key="id" :label="name" :title>
      <p v-for="step in STEPS" :key="step">
        Schritt {{ step }}: Öffne die Einstellungen und dort die Bedienungshilfen. Warum das hilft,
        steht im <DbfLink :to="`/guide/zahlen?step=${step}`">Ratgeber</DbfLink>.
      </p>
      <template v-if="id === 'iphone'">
        <h4 id="schrift">Größere Schrift</h4>
        <p>Schieb den Regler nach rechts.</p>
      </template>
    </DbfTab>
  </DbfTabs>
  <p v-if="chosenName">Probier gleich aus, ob du auf dem Gerät „{{ chosenName }}“ besser liest.</p>
</template>
