<script setup lang="ts">
/**
 * Strip above every page of the demo. It says that everything is invented, leads to all components and, in a wide window,
 * switches between the looks of the frame.
 */
import { MANUAL } from '../brand/addresses.ts'
import { useOrganisationAddress } from '../organisations/use-organisation-address.ts'
import { useVariantChoice } from './use-variant-choice.ts'
import { VARIANTS } from './variants.ts'

/**
 * Page that people see. Only those of the large app stand in a frame with a column.
 */
const route = useRoute()

/**
 * Address of the organisation in which people work at the moment.
 */
const home = useOrganisationAddress()

/**
 * Look of the frame.
 */
const variant = useVariantChoice()
</script>

<template>
  <aside class="demo-strip" aria-label="Über diese Demo">
    <p>Demo – alles ist erfunden</p>
    <DbfNavigation label="Demo" row secondary>
      <DbfNavigationList>
        <DbfNavigationLink v-if="route.meta.layout" :to="home">Prüfbuch</DbfNavigationLink>
        <DbfNavigationLink :to="`${home}/komponenten`">Alle Komponenten</DbfNavigationLink>
        <DbfNavigationLink :to="MANUAL">Handbuch</DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>
    <div v-if="!route.meta.layout" class="demo-variants">
      <p aria-hidden="true">App Frame:</p>
      <DbfSegmentedButton v-model="variant" legend="App Frame" hide-legend>
        <DbfSegment v-for="{ value, shortName } in VARIANTS" :key="value" :value>
          {{ shortName }}
        </DbfSegment>
      </DbfSegmentedButton>
    </div>
    <noscript>Ohne JavaScript kannst du die Demo ansehen, aber nichts abschicken.</noscript>
  </aside>
</template>
