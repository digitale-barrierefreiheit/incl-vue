<script setup lang="ts">
/**
 * Bars with the buttons of a program, and the editor for longer texts.
 */
import ChangingLine from '../../../showcase/ChangingLine.vue'
import ShowcaseEntry from '../../../showcase/ShowcaseEntry.vue'
import { useLineLook } from '../../../showcase/use-line-look.ts'

definePageMeta({ title: 'Texte bearbeiten' })

/**
 * Line below the toolbar.
 */
const line = useLineLook()

/**
 * Line below the ribbon.
 */
const ribbonLine = useLineLook()

/**
 * What changes the line below the toolbar.
 */
const { look, undoReason, redoReason, lastChange } = line

/**
 * What changes the line below the ribbon.
 */
const {
  look: ribbonLook,
  undoReason: ribbonUndoReason,
  redoReason: ribbonRedoReason,
  lastChange: lastRibbonChange,
} = ribbonLine

/**
 * Toolbar of the ribbon that is open.
 */
const openTab = ref('start')

/**
 * What people have inserted into the text below the ribbon.
 */
const insertions = ref<string[]>([])

/**
 * Text in the large editor.
 */
const report = ref(
  '<h3>Was gut klappt</h3><p>Alle Formulare lassen sich <strong>mit der Tastatur</strong> ausfüllen.</p>',
)

/**
 * Text in the small editor.
 */
const comment = ref('')
</script>

<template>
  <div class="app-head"><h1>Texte bearbeiten</h1></div>
  <ShowcaseEntry name="Toolbar">
    <DbfToolbar v-model:status="lastChange" label="Zeile gestalten">
      <DbfToolbarGroup>
        <DbfToolbarButton
          icon="undo"
          direction="backward"
          :disabled-reason="undoReason"
          @click="line.step(-1)"
        >
          Rückgängig
        </DbfToolbarButton>
        <DbfToolbarButton icon="redo" :disabled-reason="redoReason" @click="line.step(1)">
          Wiederholen
        </DbfToolbarButton>
      </DbfToolbarGroup>
      <DbfToolbarGroup>
        <DbfToggleButton
          icon="heading"
          :model-value="look.kind === 'heading'"
          @update:model-value="line.switchKind('heading')"
        >
          Überschrift
        </DbfToggleButton>
        <DbfToggleButton
          icon="bold"
          :model-value="look.kind === 'heading' || look.isBold"
          :disabled="look.kind === 'heading'"
          hint="Überschriften sind immer fett."
          @update:model-value="line.change({ isBold: $event })"
        >
          Fett
        </DbfToggleButton>
      </DbfToolbarGroup>
    </DbfToolbar>
    <ChangingLine :look>Die Website braucht Untertitel.</ChangingLine>
    <h3>Mit Symbolen, in Blöcken und im Rahmen</h3>
    <DbfToolbar
      v-for="barLook in ['in-blocks', 'in-frame'] as const"
      :key="barLook"
      :label="`Bericht verwalten, ${barLook === 'in-blocks' ? 'in Blöcken' : 'im Rahmen'}`"
      :look="barLook"
      labels="symbols"
    >
      <DbfToolbarGroup>
        <DbfToolbarButton icon="print">Drucken</DbfToolbarButton>
        <DbfToolbarButton icon="download">Herunterladen</DbfToolbarButton>
      </DbfToolbarGroup>
      <DbfToolbarGroup>
        <DbfToolbarButton icon="delete">Löschen</DbfToolbarButton>
      </DbfToolbarGroup>
    </DbfToolbar>
  </ShowcaseEntry>
  <ShowcaseEntry name="Ribbon">
    <div>
      <DbfRibbon
        v-model="openTab"
        v-model:status="lastRibbonChange"
        label="Notiz bearbeiten"
        content-id="notiz"
      >
        <DbfRibbonTab id="start" label="Start">
          <DbfToolbarGroup label="Schritte">
            <DbfToolbarButton
              direction="backward"
              :disabled-reason="ribbonUndoReason"
              @click="ribbonLine.step(-1)"
            >
              Rückgängig
            </DbfToolbarButton>
            <DbfToolbarButton :disabled-reason="ribbonRedoReason" @click="ribbonLine.step(1)">
              Wiederholen
            </DbfToolbarButton>
          </DbfToolbarGroup>
          <DbfToolbarGroup label="Schrift">
            <DbfToggleButton
              hide-check-mark
              :model-value="ribbonLook.isBold"
              @update:model-value="ribbonLine.change({ isBold: $event })"
            >
              Fett
            </DbfToggleButton>
            <DbfToggleButton
              hide-check-mark
              :model-value="ribbonLook.isItalic"
              @update:model-value="ribbonLine.change({ isItalic: $event })"
            >
              Kursiv
            </DbfToggleButton>
          </DbfToolbarGroup>
          <DbfToolbarGroup label="Absatz">
            <DbfToggleButton
              hide-check-mark
              :model-value="ribbonLook.kind === 'list'"
              @update:model-value="ribbonLine.switchKind('list')"
            >
              Liste
            </DbfToggleButton>
          </DbfToolbarGroup>
        </DbfRibbonTab>
        <DbfRibbonTab id="einfuegen" label="Einfügen">
          <DbfToolbarGroup label="Texte">
            <DbfToolbarButton @click="insertions.push('Heute, 9:12\u00A0Uhr')">
              Uhrzeit <span class="visually-hidden">einfügen</span>
            </DbfToolbarButton>
            <DbfToolbarButton @click="insertions.push('Kim Beispiel')">
              Name <span class="visually-hidden">einfügen</span>
            </DbfToolbarButton>
          </DbfToolbarGroup>
        </DbfRibbonTab>
      </DbfRibbon>
      <section id="notiz" class="prose" aria-label="Notiz" tabindex="-1">
        <ChangingLine :look="ribbonLook">Bitte noch einmal mit NVDA prüfen.</ChangingLine>
        <p v-for="(insertion, index) in insertions" :key="index">{{ insertion }}</p>
      </section>
    </div>
  </ShowcaseEntry>
  <ShowcaseEntry name="Rich Text Editor">
    <div class="form">
      <DbfRichTextEditor
        v-model="report"
        label="Zusammenfassung"
        hint="Gib jedem Abschnitt eine Überschrift."
        subheadings
      />
      <DbfRichTextEditor
        v-model="comment"
        label="Notiz für die Redaktion"
        optional
        look="in-frame"
        labels="symbols"
      />
    </div>
  </ShowcaseEntry>
</template>
