<script setup lang="ts">
/**
 * All templates in a tree, and beside it the one that people have chosen. The address names it.
 */
import { useAddressQuery } from '../../frame/use-address-query.ts'
import { useOrganisationAddress } from '../../organisations/use-organisation-address.ts'
import { findTemplate, TEMPLATE_FOLDERS } from '../../templates/templates.ts'

definePageMeta({ title: 'Vorlagen' })

/**
 * Address of this page.
 */
const path = `${useOrganisationAddress().value}/vorlagen`

/**
 * Names in the address.
 */
const slugs = useAddressQuery('vorlage')

/**
 * Template that people have chosen.
 */
const template = computed(() => findTemplate(slugs.value[0]))

useHead({ title: () => (template.value ? `${template.value.name} – Vorlagen` : 'Vorlagen') })
</script>

<template>
  <div class="app-head"><h1>Vorlagen</h1></div>
  <div class="split">
    <DbfTree id="vorlagen" aria-label="Vorlagen">
      <DbfTreeBranch v-for="{ name, templates } in TEMPLATE_FOLDERS" :key="name" :title="name">
        <DbfTreeLink v-for="one in templates" :key="one.slug" :to="`${path}?vorlage=${one.slug}`">
          {{ one.name }}
        </DbfTreeLink>
      </DbfTreeBranch>
    </DbfTree>
    <div v-if="template" class="prose">
      <h2>{{ template.name }}</h2>
      <ul>
        <li v-for="check in template.checks" :key="check">{{ check }}</li>
      </ul>
    </div>
    <p v-else>Eine Vorlage sagt dir, was du prüfst. Wähl eine aus.</p>
  </div>
</template>
