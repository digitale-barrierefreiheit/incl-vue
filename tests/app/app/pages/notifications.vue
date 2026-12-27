<script setup lang="ts">
/**
 * Page with the other look that a page can choose for switches, toggle buttons and segmented buttons:
 * the switches stand at the end and show a check mark, the buttons show none.
 */
useHead({ title: 'Benachrichtigungen' })

/**
 * Whether the app sends emails.
 */
const sendsEmails = ref(true)

/**
 * Whether someone calls.
 */
const usesTelephone = ref(false)

/**
 * Whether messages may also arrive at the weekend.
 */
const includesWeekend = ref(true)

/**
 * How often messages arrive.
 */
const frequency = ref('taeglich')

/**
 * How many notifications people have not read yet.
 */
const unread = useState<number>('unread')
</script>

<template>
  <h1>Benachrichtigungen</h1>
  <div class="actions">
    <DbfButton variant="secondary" @click="unread = 0">Alle als gelesen markieren</DbfButton>
  </div>
  <DbfSwitchGroup legend="Wege" switches-at-end>
    <DbfSwitch v-model="sendsEmails" show-check-mark>E-Mail</DbfSwitch>
    <DbfSwitch v-model="usesTelephone" show-check-mark>Telefon</DbfSwitch>
  </DbfSwitchGroup>
  <h2>Zeiten</h2>
  <div class="actions">
    <DbfToggleButton v-model="includesWeekend" hide-check-mark>Auch am Wochenende</DbfToggleButton>
  </div>
  <DbfSegmentedButton v-model="frequency" legend="Häufigkeit" equal-width hide-check-mark>
    <DbfSegment value="taeglich">Täglich</DbfSegment>
    <DbfSegment value="sofort" disabled hint="Sofort geht es nur per Telefon.">Sofort</DbfSegment>
  </DbfSegmentedButton>
</template>
