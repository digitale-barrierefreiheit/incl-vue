<script setup lang="ts">
/**
 * Frame of a website with many areas, which stand under „Menü“ where there is little room.
 */
import { LOGO, NAME } from '../brand.ts'

defineOptions({ name: 'WebsiteFrame' })
</script>

<template>
  <DbfSkipLink to="#inhalt" />
  <DbfHeader :logo="LOGO" :name="NAME" menu-title="Menü">
    <template #languages>
      <DbfNavigationLink to="/instructions">Leichte Sprache</DbfNavigationLink>
      <DbfNavigationLink to="/carousel">Gebärdensprache</DbfNavigationLink>
    </template>
    <template #tools>
      <DbfNavigationLink to="/criteria">Suche</DbfNavigationLink>
    </template>
    <DbfNavigationLink to="/news">Neuigkeiten</DbfNavigationLink>
    <DbfNavigationLink to="/evening">Termine</DbfNavigationLink>
    <DbfNavigationLink to="/guide">Ratgeber</DbfNavigationLink>
    <DbfNavigationLink to="/questions">Fragen</DbfNavigationLink>
    <li><DbfCallToAction to="/form">Melde dich an</DbfCallToAction></li>
  </DbfHeader>
  <main id="inhalt" tabindex="-1"><slot /></main>
  <WebsiteFooter />
</template>
