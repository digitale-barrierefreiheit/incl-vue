<script setup lang="ts">
/**
 * Links to what the law asks for, which stand at the end of every page. They lead to the real website of the association.
 */
import { WEBSITE } from './addresses.ts'
</script>

<template>
  <DbfNavigationLink :to="`${WEBSITE}/accessibility-statement`">Barrierefreiheit</DbfNavigationLink>
  <DbfNavigationLink :to="`${WEBSITE}/legal-notice`">Impressum</DbfNavigationLink>
  <DbfNavigationLink :to="`${WEBSITE}/privacy-policy`">Datenschutz</DbfNavigationLink>
</template>
