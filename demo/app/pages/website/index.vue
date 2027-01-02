<script setup lang="ts">
/**
 * First page of a website, which shows its header and its footer.
 */
definePageMeta({ layout: 'website' })

useHead({ title: 'So sieht eine Website aus' })
</script>

<template>
  <div class="page-head">
    <h1>So sieht eine Website aus</h1>
    <p class="lead">Oben steht der Header, unten der Footer.</p>
  </div>
  <div class="section page-content prose">
    <p>
      Der Header zeigt die Bereiche, in schmalen Fenstern unter „Menü“. Im Footer stehen Kontakt und
      Impressum. Das Logo führt zum Anfang der Demo, also zum Prüfbuch.
    </p>
    <DbfLinkList>
      <li><DbfLink to="/website/termine">Termine</DbfLink></li>
    </DbfLinkList>
  </div>
</template>
