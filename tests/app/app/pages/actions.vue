<script setup lang="ts">
/**
 * Page with every kind of button, also while an action goes on, and with every kind of notice.
 */
useHead({ title: 'Aktionen' })
</script>

<template>
  <h1>Aktionen</h1>
  <div class="actions">
    <DbfButton>Senden</DbfButton>
    <DbfButton variant="secondary" direction="backward">
      <template #icon><span class="icon icon-back"></span></template>
      Zurück
    </DbfButton>
    <DbfButton variant="quiet" direction="none">Abbrechen</DbfButton>
    <DbfIconButton icon="search" label="Suche" />
  </div>
  <div class="actions">
    <DbfButton loading loading-label="Der Antrag wird gesendet.">Antrag absenden</DbfButton>
    <DbfButton variant="secondary" disabled-reason="Gerade gibt es keine Verbindung.">
      Speichern
    </DbfButton>
  </div>
  <DbfNotice type="error" title="Der Antrag wurde nicht gesendet.">
    Die Verbindung ist abgebrochen.
  </DbfNotice>
  <DbfNotice type="important" title="Die Versammlung ist verlegt." :heading-level="2">
    <p>Sie findet am 18. März statt.</p>
  </DbfNotice>
  <DbfNotice type="warning" title="Die Frist endet morgen.">Schick deinen Antrag ab.</DbfNotice>
  <DbfNotice type="info">Du kannst uns auch anrufen.</DbfNotice>
  <DbfNotice type="success" label="Gespeichert" title="Deine Angaben sind gespeichert.">
    Du kannst sie jederzeit ändern.
  </DbfNotice>
  <div class="actions">
    <DbfCallToAction to="/application">Stell einen Antrag</DbfCallToAction>
  </div>
</template>
