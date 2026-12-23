<script setup lang="ts">
/**
 * Page with a form that arrives only at the third attempt, and with the notices that tell what came of
 * every attempt. People try again with the button of the form or with the one in the notice. Another
 * notice appears by itself when the connection is lost.
 */
useHead({ title: 'Antrag' })

/**
 * Number of paragraphs above and below the form, so that a notice can appear outside of the window.
 */
const PARAGRAPHS = 12

/**
 * What people have written.
 */
const answers = reactive({ name: '', email: '' })

/**
 * Whether the app is sending the application.
 */
const isSending = ref(false)

/**
 * How many attempts have failed so far.
 */
const failures = ref(0)

/**
 * Whether the last attempt has failed.
 */
const hasFailed = ref(false)

/**
 * Whether the application has arrived.
 */
const hasArrived = ref(false)

/**
 * Whether the connection is lost.
 */
const isOffline = ref(false)

/**
 * What came of the last attempt. It names the number of the attempt, so that people notice the news.
 */
const failure = computed(() =>
  failures.value > 1
    ? `Der Antrag wurde wieder nicht gesendet (Versuch ${failures.value}).`
    : 'Der Antrag wurde nicht gesendet.',
)

/**
 * Sends the application. What people know of the last attempt stays until the result is there.
 */
async function send(): Promise<void> {
  isSending.value = true
  const answer = await $fetch('/api/applications', {
    method: 'POST',
    query: { attempt: failures.value + 1 },
  })
  isSending.value = false
  failures.value = answer.hasArrived ? 0 : failures.value + 1
  hasFailed.value = !answer.hasArrived
  hasArrived.value = answer.hasArrived
}

/**
 * Begins a new attempt with the button of the form, after which the last one does not count any more.
 */
async function sendAnew(): Promise<void> {
  if (isSending.value) return
  hasFailed.value = false
  hasArrived.value = false
  await send()
}

/**
 * Looks whether the connection is back.
 */
function connect(): void {
  isOffline.value = !navigator.onLine
}

onMounted(() => window.addEventListener('offline', connect))
onBeforeUnmount(() => window.removeEventListener('offline', connect))
</script>

<template>
  <h1>Antrag</h1>
  <p v-for="paragraph in PARAGRAPHS" :key="paragraph">Wir lesen jeden Antrag und antworten dir.</p>
  <form class="form" novalidate @submit.prevent="sendAnew">
    <DbfTextField v-model="answers.name" label="Vor- und Nachname" autocomplete="name" />
    <DbfTextField
      v-model="answers.email"
      label="E-Mail-Adresse"
      inputmode="email"
      autocomplete="email"
    />
    <div class="actions">
      <DbfButton type="submit" :loading="isSending" loading-label="Der Antrag wird gesendet.">
        Antrag absenden
      </DbfButton>
    </div>
    <DbfNotice v-model:open="hasFailed" type="error" live="assertive" :title="failure">
      Die Verbindung ist abgebrochen. Deine Eingaben bleiben erhalten.
      <template #actions>
        <DbfButton variant="secondary" :loading="isSending" @click="send">
          Noch einmal senden
        </DbfButton>
      </template>
    </DbfNotice>
    <DbfNotice
      v-model:open="hasArrived"
      type="success"
      live="polite"
      title="Wir haben deinen Antrag."
    >
      Wir antworten dir in einer Woche.
    </DbfNotice>
    <DbfNotice
      v-model:open="isOffline"
      type="warning"
      live="polite"
      unprompted
      title="Du bist offline."
    >
      Deine Eingaben bleiben erhalten.
      <template #actions>
        <DbfButton variant="secondary" @click="connect">Neu verbinden</DbfButton>
      </template>
    </DbfNotice>
  </form>
  <p v-for="paragraph in PARAGRAPHS" :key="paragraph">Du kannst uns auch anrufen.</p>
</template>
