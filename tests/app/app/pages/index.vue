<script setup lang="ts">
/**
 * Page with everything that leads elsewhere: links, calls to action and cards.
 */
import type { LinkedFile } from '@digitale-barrierefreiheit/vue'

useHead({ title: 'Wege' })

/**
 * File that a link leads to.
 */
const statute: LinkedFile = { format: 'PDF', bytes: 145_000 }
</script>

<template>
  <h1>Wege</h1>
  <p>
    Du kannst eine <DbfLink to="/form">Anmeldung</DbfLink>, deine
    <DbfLink to="/settings" sign-in-required>Einstellungen</DbfLink> oder die
    <DbfLink to="https://www.w3.org/TR/WCAG22/" hreflang="en">WCAG 2.2</DbfLink> öffnen.
  </p>
  <DbfLinkList>
    <li><DbfLink to="/satzung.pdf" :file="statute">Satzung</DbfLink></li>
    <li><DbfLink to="/actions">Aktionen</DbfLink></li>
    <li><DbfLink to="/articles">Artikel</DbfLink></li>
    <li><DbfLink to="/instructions#android">Mehr Kontrast auf Android</DbfLink></li>
    <li><DbfLink to="/carousel">Bilder</DbfLink></li>
    <li><DbfLink to="/criteria">Erfolgskriterien</DbfLink></li>
    <li><DbfLink to="/documents">Dokumente</DbfLink></li>
    <li><DbfLink to="/drafts">Entwurf</DbfLink></li>
    <li><DbfLink to="/editor">Texte bearbeiten</DbfLink></li>
    <li><DbfLink to="/events">Termine</DbfLink></li>
    <li><DbfLink to="/files">Dateien</DbfLink></li>
    <li><DbfLink to="/progress">Fortschritt</DbfLink></li>
    <li><DbfLink to="/selection">Auswahl</DbfLink></li>
  </DbfLinkList>
  <div class="actions">
    <DbfCallToAction to="/form">Melde dich an</DbfCallToAction>
  </div>
  <h2>Themen</h2>
  <DbfCardList>
    <DbfCard to="/form" :heading-level="3">
      <template #title>Anmeldung</template>
      <p>Hier meldest du dich zur Versammlung an.</p>
    </DbfCard>
    <DbfCard to="https://www.w3.org/WAI/" :heading-level="3">
      <template #title>Barrierefreiheit im Web</template>
      <p>Das W3C erklärt die Grundlagen.</p>
    </DbfCard>
  </DbfCardList>
  <h2>Was wir tun</h2>
  <DbfCardList joined>
    <DbfCard emphasis :heading-level="3">
      <template #title>Aufklären</template>
      <p>Wir schaffen Bewusstsein für digitale Barrieren.</p>
    </DbfCard>
    <DbfCard emphasis :heading-level="3">
      <template #title>Vernetzen</template>
      <p>Wir bringen Menschen zusammen.</p>
    </DbfCard>
  </DbfCardList>
</template>
