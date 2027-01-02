<script setup lang="ts">
/**
 * Buttons, which do something, and links, which lead somewhere.
 */
import { MANUAL, WEBSITE } from '../../../brand/addresses.ts'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'
import { waitForServer } from '../../../waiting/wait-for-server.ts'

definePageMeta({ title: 'Buttons und Links' })

/**
 * File of the manual to which some links lead.
 */
const FILE = `${MANUAL}/brand/logo/logo_light.svg`

/**
 * What these links say about the file.
 */
const FILE_FACTS = { format: 'SVG', bytes: 5616 }

/**
 * Whether the button waits for an answer.
 */
const isLoading = ref(false)

/**
 * Lets the button wait for a moment.
 */
async function load(): Promise<void> {
  isLoading.value = true
  await waitForServer()
  isLoading.value = false
}
</script>

<template>
  <div class="app-head"><h1>Buttons und Links</h1></div>
  <ShowcaseEntry name="Button">
    <h3>Varianten</h3>
    <div class="actions">
      <DbfButton>Prüfung anlegen</DbfButton>
      <DbfButton variant="secondary">Entwurf speichern</DbfButton>
      <DbfButton variant="quiet">Alles verwerfen</DbfButton>
    </div>
    <h3>Richtungen</h3>
    <div class="actions">
      <DbfButton variant="secondary" direction="backward">
        <template #icon><span class="icon icon-back"></span></template>
        Zurück zu den Fragen
      </DbfButton>
      <DbfButton>
        Weiter zur Übersicht
        <template #trailingIcon><span class="icon icon-forward"></span></template>
      </DbfButton>
      <DbfButton variant="secondary" direction="none">Text kopieren</DbfButton>
    </div>
    <h3>Zustände</h3>
    <div class="actions">
      <DbfButton :loading="isLoading" loading-label="Der Bericht wird gesendet." @click="load">
        Bericht senden
      </DbfButton>
      <DbfButton variant="secondary" disabled-reason="Zuerst muss jemand den Bericht freigeben.">
        Bericht veröffentlichen
      </DbfButton>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Icon Button" page="button">
    <div class="actions">
      <DbfIconButton icon="search" label="Suchen" />
      <DbfIconButton icon="search" label="Alles durchsuchen" variant="secondary" />
      <DbfIconButton icon="print" label="Seite drucken" variant="secondary" />
      <DbfIconButton icon="close" label="Hinweis schließen" />
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Call to Action" page="button">
    <div class="actions">
      <DbfCallToAction to="/buecherei/pruefungen/neu">Leg eine Prüfung an</DbfCallToAction>
      <DbfCallToAction to="/buecherei" direction="backward">Zurück zur Übersicht</DbfCallToAction>
      <DbfCallToAction to="/buecherei/berichte" sign-in-required>Lies die Berichte</DbfCallToAction>
      <DbfCallToAction :to="WEBSITE">Lern den Verein kennen</DbfCallToAction>
      <DbfCallToAction :to="FILE" :file="FILE_FACTS">Lade das Logo herunter</DbfCallToAction>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Link">
    <p>
      Ein Link steht im Text, zum Beispiel zu den
      <DbfLink to="/buecherei/maengel">offenen Mängeln</DbfLink>. Er sagt, wenn er zu
      <DbfLink :to="WEBSITE">einer anderen Website</DbfLink> führt, zu
      <DbfLink :to="FILE" :file="FILE_FACTS">einer Datei</DbfLink> oder in
      <DbfLink to="/konto" sign-in-required>einen geschützten Bereich</DbfLink>.
    </p>
  </ShowcaseEntry>
  <ShowcaseEntry name="Link List" page="link">
    <DbfLinkList>
      <li><DbfLink to="/buecherei/pruefungen">Alle Prüfungen</DbfLink></li>
      <li><DbfLink to="/buecherei/vorlagen">Alle Vorlagen</DbfLink></li>
      <li><DbfLink to="/organisationen">Organisation wechseln</DbfLink></li>
    </DbfLinkList>
  </ShowcaseEntry>
</template>
