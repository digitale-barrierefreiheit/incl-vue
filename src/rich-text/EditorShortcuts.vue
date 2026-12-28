<script setup lang="ts">
/**
 * List of keys below the text of the editor. Where the buttons show symbols alone, it also says what each symbol means,
 * because touchscreens show no tooltip.
 */
import { computed } from 'vue'
import DbfDisclosure from '../disclosures/DbfDisclosure.vue'
import type { ButtonLabels } from './buttons.ts'
import { listShortcuts } from './shortcuts.ts'

const { labels } = defineProps<{
  /** What the buttons show. */
  labels: ButtonLabels
}>()

/**
 * Whether the buttons show symbols alone.
 */
const areSymbolsAlone = computed(() => labels === 'symbols')

/**
 * Title of the list.
 */
const title = computed(() => (areSymbolsAlone.value ? 'Symbole und Tastenkürzel' : 'Tastenkürzel'))
</script>

<template>
  <DbfDisclosure :title>
    <dl class="shortcut-list">
      <div v-for="{ effect, icon, keys } in listShortcuts(areSymbolsAlone)" :key="effect">
        <dt>
          <span v-if="areSymbolsAlone && icon" :class="`icon icon-${icon}`" aria-hidden="true" />
          {{ effect }}
        </dt>
        <dd>
          <template v-for="(part, index) in keys" :key="part"
            ><wbr v-if="index > 0" />{{ part }}</template
          >
        </dd>
      </div>
    </dl>
    <p>
      Auf dem Mac nimmst du statt Strg die Befehlstaste und statt Alt die Wahltaste. „Überschrift“
      ist dort Befehlstaste+<wbr />Wahltaste+2. Für F10 brauchst du oft zusätzlich die Taste fn.
    </p>
  </DbfDisclosure>
</template>
