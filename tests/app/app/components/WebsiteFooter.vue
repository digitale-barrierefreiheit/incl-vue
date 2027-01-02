<script setup lang="ts">
/**
 * End of every page in the frame of a website.
 */
import { LOGO, NAME } from '../brand.ts'
</script>

<template>
  <DbfFooter :logo="LOGO" :name="NAME" motto="Gemeinsam geht es besser">
    <template #contact>
      <p>Musterstraße 1<br />90000 Musterstadt</p>
      <p><DbfLink to="mailto:verein@example.org">verein@example.org</DbfLink></p>
    </template>
    <DbfNavigation label="Mitmachen">
      <DbfNavigationList title="Mitmachen">
        <DbfNavigationLink to="/form">Melde dich an</DbfNavigationLink>
        <DbfNavigationLink to="/post">Schreib einen Beitrag</DbfNavigationLink>
      </DbfNavigationList>
    </DbfNavigation>
    <template #rows>
      <DbfNavigation label="Rechtliches" row secondary>
        <DbfNavigationList>
          <DbfNavigationLink to="/notifications">Datenschutz</DbfNavigationLink>
          <DbfNavigationLink to="/questions">Impressum</DbfNavigationLink>
        </DbfNavigationList>
      </DbfNavigation>
    </template>
  </DbfFooter>
</template>
