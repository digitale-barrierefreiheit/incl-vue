<script setup lang="ts">
/**
 * Page on which people sign in with their password and a code from a message. Below, they look what the app has read from
 * the code of a letter.
 */
useHead({ title: 'Melde dich an' })

/**
 * Password of the account.
 */
const password = ref('')

/**
 * Code from a message.
 */
const messageCode = ref('')

/**
 * Code from a letter.
 */
const letterCode = ref('')
</script>

<template>
  <h1>Melde dich an</h1>
  <form class="form" action="/settings" novalidate>
    <DbfPasswordField
      v-model="password"
      label="Passwort"
      autocomplete="current-password"
      name="password"
    />
    <DbfCodeField
      v-model="messageCode"
      label="Code aus der SMS"
      hint="Wir haben ihn dir gerade geschickt. Er hat 6 Ziffern."
      :digits="6"
      :group-size="3"
      autocomplete="one-time-code"
      name="message-code"
    />
    <DbfCodeField
      v-model="letterCode"
      label="Code aus dem Brief"
      hint="Er hat 12 Ziffern."
      :digits="12"
      name="letter-code"
    />
    <p>
      Gelesen: <output>{{ letterCode }}</output>
    </p>
    <div class="actions"><DbfButton type="submit">Melde dich an</DbfButton></div>
  </form>
</template>
