<script setup lang="ts">
/**
 * Frame of a website with so few areas that they need no menu.
 */
import { LOGO, NAME } from '../brand.ts'
</script>

<template>
  <DbfSkipLink to="#inhalt" />
  <DbfHeader :logo="LOGO" :name="NAME">
    <template #tools>
      <DbfNavigationLink to="/criteria">Suche</DbfNavigationLink>
    </template>
    <DbfNavigationLink to="/news">Neuigkeiten</DbfNavigationLink>
    <DbfNavigationLink to="/evening">Termine</DbfNavigationLink>
  </DbfHeader>
  <main id="inhalt" tabindex="-1"><slot /></main>
  <WebsiteFooter />
</template>
