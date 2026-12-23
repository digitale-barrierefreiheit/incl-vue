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
  <!-- @vue-expect-error The titles of an accordion are headings, whose level the app knows. -->
  <DbfAccordion><DbfDisclosure title="Kosten">Nichts.</DbfDisclosure></DbfAccordion>
  <!-- @vue-expect-error A navigation needs a name. -->
  <DbfNavigation><DbfNavigationList /></DbfNavigation>
  <!-- @vue-expect-error A group needs a title that opens it. -->
  <DbfNavigationGroup />
  <!-- @vue-expect-error There is no such reason to mark a link. -->
  <DbfNavigationLink to="/kb" current="true">Wissen</DbfNavigationLink>
  <!-- @vue-expect-error Breadcrumbs begin with the pages above the current one. -->
  <DbfBreadcrumbs current-page="Overlay-Tools" />
</template>
