<script setup lang="ts">
/**
 * Uses components in ways that the type check of every app has to notice. No page shows it.
 */

/**
 * Text that is no answer to a question with yes or no.
 */
const text = ref('')
</script>

<template>
  <!-- @vue-expect-error A field needs a label. -->
  <DbfTextField v-model="text" />
  <!-- @vue-expect-error The browser never checks a field itself. -->
  <DbfTextField v-model="text" label="Name" required />
  <!-- @vue-expect-error There is no such variant. -->
  <DbfButton variant="huge">Senden</DbfButton>
  <!-- @vue-expect-error A button that is not available says why. -->
  <DbfButton disabled>Senden</DbfButton>
  <!-- @vue-expect-error A switch is on or off. -->
  <DbfSwitch v-model="text">Untertitel</DbfSwitch>
</template>
