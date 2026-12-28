<script setup lang="ts">
/**
 * Warning above the toolbar about a text from another editor: something of it would get lost if people change and save
 * it here.
 */
import DbfNotice from '../notices/DbfNotice.vue'

defineProps<{
  /** Id of the warning, to which the text refers. */
  id: string
}>()
</script>

<template>
  <DbfNotice :id type="warning" title="Nicht alles aus diesem Text passt in den Editor.">
    <p>
      Der Editor kennt zum Beispiel keine Bilder, Tabellen und Zitate. Wenn du den Text änderst und
      speicherst, verschwinden die Bilder. Von Tabellen und Zitaten bleiben nur die Wörter.
    </p>
  </DbfNotice>
</template>
