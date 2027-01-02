<script setup lang="ts">
/**
 * Uses every model with a plain ref of the app, which the type check has to accept. No page shows it.
 */

/**
 * Text, or the value of one option.
 */
const text = ref('')

/**
 * Whether something is on or open.
 */
const isOn = ref(false)

/**
 * Values of several options.
 */
const values = ref<string[]>([])

/**
 * Words for the entries of a list.
 */
const nouns = { one: 'Sprache', many: 'Sprachen' }
</script>

<template>
  <DbfCallout v-model:open="isOn" close-label="Hinweis schließen">Neu: Tabs</DbfCallout>
  <DbfCheckbox v-model="isOn">Newsletter</DbfCheckbox>
  <DbfCheckboxGroup v-model="values" legend="Sprachen" />
  <DbfCodeField v-model="text" label="Code" :digits="12" />
  <DbfDataTable
    v-model:order="text"
    v-model:chosen="values"
    caption="Sprachen"
    :nouns
    :columns="[]"
    :records="[]"
  />
  <DbfDialog v-model:open="isOn" title="Entwurf löschen?" action-label="Löschen" />
  <DbfDisclosure v-model:open="isOn" title="Kosten">Nichts.</DbfDisclosure>
  <DbfDropdown v-model="text" label="Sprache" :options="[]" />
  <DbfNavigationGroup v-model:open="isOn" title="Wissen" />
  <DbfNotice v-model:open="isOn" type="info" title="Gespeichert" :heading-level="2" />
  <DbfPasswordField v-model="text" label="Passwort" autocomplete="current-password" />
  <DbfPopover v-model:open="isOn" label="Was heißt das?">Ein Beispiel</DbfPopover>
  <DbfRadioGroup v-model="text" legend="Sprache" />
  <DbfRibbon v-model="text" v-model:status="text" label="Text bearbeiten" content-id="text" />
  <DbfRichTextEditor v-model="text" label="Text des Beitrags" />
  <DbfSegmentedButton v-model="text" legend="Ansicht" />
  <DbfSelectionList v-model="values" legend="Sprachen" :options="[]" :nouns />
  <DbfSwitch v-model="isOn">Untertitel</DbfSwitch>
  <DbfTabs v-model="text" label="Dein Gerät" :heading-level="2" />
  <DbfTextArea v-model="text" label="Nachricht" />
  <DbfTextField v-model="text" label="Name" />
  <DbfToggleButton v-model="isOn">Termine</DbfToggleButton>
  <DbfToolbar v-model:status="text" label="Text bearbeiten" />
  <DbfTreeBranch v-model:open="isOn" title="Satzung" />
</template>
