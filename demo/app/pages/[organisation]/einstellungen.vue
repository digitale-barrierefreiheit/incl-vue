<script setup lang="ts">
/**
 * Settings of the app. Those of the frame work at once and stay until the next visit.
 */
import { useFrameChoices } from '../../frame/use-frame-choices.ts'
import { useVariantChoice } from '../../frame/use-variant-choice.ts'
import { VARIANTS } from '../../frame/variants.ts'
import { MAIL_TIMES } from '../../settings/mail-times.ts'

definePageMeta({ title: 'Einstellungen' })

/**
 * Whether an e-mail tells about deadlines.
 */
const tellsDeadlines = ref(true)

/**
 * Whether an e-mail tells about new defects.
 */
const tellsDefects = ref(false)

/**
 * Hour at which the e-mail comes.
 */
const mailTime = ref('8')

/**
 * Choices for the frame.
 */
const choices = useFrameChoices()

/**
 * Look of the frame.
 */
const variant = useVariantChoice()

/**
 * Whether everything stands in one column, the organisation too.
 */
const isInOneColumn = computed(() => variant.value === 'one-column')
</script>

<template>
  <div class="app-head"><h1>Einstellungen</h1></div>
  <h2>E-Mails</h2>
  <DbfSwitchGroup
    legend="Darüber schreiben wir dir"
    hint="Alles steht in einer einzigen E-Mail am Tag."
  >
    <DbfSwitch v-model="tellsDeadlines">Eine Frist läuft bald ab</DbfSwitch>
    <DbfSwitch v-model="tellsDefects">Jemand trägt einen Mangel ein</DbfSwitch>
    <DbfSwitch :model-value="true" disabled hint="Das erfährst du immer, zu deiner Sicherheit.">
      Jemand meldet sich mit deinem Konto an
    </DbfSwitch>
  </DbfSwitchGroup>
  <DbfDropdown
    v-model="mailTime"
    label="Uhrzeit der E-Mail"
    :options="MAIL_TIMES"
    setting
    name="uhrzeit"
  />
  <h2>Aussehen der App</h2>
  <DbfColorSchemeSwitch />
  <div class="actions"><DbfContrastSwitch /></div>
  <DbfRadioGroup
    v-model="variant"
    legend="Variante des App Frames"
    hint="In schmalen Fenstern sehen die Varianten fast gleich aus."
    setting
  >
    <DbfRadioButton v-for="{ value, name, hint } in VARIANTS" :key="value" :value :hint>
      {{ name }}
    </DbfRadioButton>
  </DbfRadioGroup>
  <DbfSwitchGroup legend="Kopf der App">
    <DbfSwitch
      v-model="choices.tenantInColumn"
      :disabled="isInOneColumn"
      :hint="
        isInOneColumn
          ? 'In dieser Variante steht sie schon in der Spalte.'
          : 'Dort bleibt ihr Name auch beim Scrollen zu sehen.'
      "
    >
      Organisation oben in der Spalte
    </DbfSwitch>
    <DbfSwitch v-model="choices.testEnvironment" hint="Zeigt das Badge hinter dem Namen der App.">
      Testumgebung
    </DbfSwitch>
  </DbfSwitchGroup>
</template>
