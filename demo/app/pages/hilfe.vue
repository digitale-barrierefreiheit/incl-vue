<script setup lang="ts">
/**
 * Help with the demo: what it is, what people can do in it and where everything comes from.
 */
import { MANUAL, REPOSITORY } from '../brand/addresses.ts'
import { LICENSE_LIST, LICENSE_LIST_FACTS } from '../brand/license-list.ts'

definePageMeta({ title: 'Hilfe' })

/**
 * Address of the file with the licenses of other programs.
 */
const licenseList = `${useRuntimeConfig().app.baseURL}${LICENSE_LIST}`
</script>

<template>
  <div class="app-head"><h1>Hilfe</h1></div>
  <p>
    Diese App gibt es nicht wirklich. Sie zeigt, wie eine App mit den Komponenten unseres
    Designsystems aussieht. Organisationen, Personen und Prüfungen sind erfunden.
  </p>
  <DbfAccordion :heading-level="2">
    <DbfDisclosure title="Was kann ich hier ausprobieren?">
      <p>
        Du kannst alles anklicken, eintragen und löschen. Damit du siehst, wie Warten aussieht,
        dauert manches absichtlich einen Moment.
      </p>
    </DbfDisclosure>
    <DbfDisclosure title="Was geschieht mit dem, was ich eingebe?">
      <p>
        Es bleibt auf deinem Gerät und ist weg, sobald du die Seite neu lädst. Der Browser merkt
        sich nur, welche Darstellung du gewählt hast.
      </p>
    </DbfDisclosure>
    <DbfDisclosure title="Wie ändere ich das Aussehen?">
      <p>
        Hell, dunkel und mehr Kontrast stellst du oben in der App ein, in schmalen Fenstern unter
        „Menü“. Vier Varianten des App Frames findest du in breiten Fenstern ganz oben und immer in
        den <DbfLink to="/buecherei/einstellungen">Einstellungen</DbfLink>.
      </p>
    </DbfDisclosure>
    <DbfDisclosure title="Wo steht, wie ich eine Komponente benutze?">
      <p>
        Auf ihrer Seite im <DbfLink :to="MANUAL">Handbuch</DbfLink>. Von jeder
        <DbfLink to="/buecherei/komponenten">Komponente in dieser Demo</DbfLink> führt ein Link
        dorthin.
      </p>
    </DbfDisclosure>
    <DbfDisclosure title="Kann ich den Code sehen?">
      <p>
        Ja. Die Komponenten und diese Demo stehen
        <DbfLink :to="REPOSITORY">auf GitHub</DbfLink>. Woher Schrift und Symbole kommen, sagt das
        Handbuch unter <DbfLink :to="`${MANUAL}/lizenzen`">Lizenzen</DbfLink>.
      </p>
      <p>
        In der Demo stecken auch Programme von anderen, zum Beispiel Vue und Nuxt. Ihre Lizenztexte
        stehen in einer Datei:
      </p>
      <DbfLinkList>
        <li>
          <DbfLink :to="licenseList" :file="LICENSE_LIST_FACTS" hreflang="en">
            Englische Lizenztexte der Programme in dieser Demo
          </DbfLink>
        </li>
      </DbfLinkList>
    </DbfDisclosure>
  </DbfAccordion>
  <h2>Andere Arten von Apps und Websites</h2>
  <DbfLinkList>
    <li><DbfLink to="/leihregal">Eine kleine App</DbfLink></li>
    <li><DbfLink to="/website">Header und Footer einer Website</DbfLink></li>
  </DbfLinkList>
</template>
