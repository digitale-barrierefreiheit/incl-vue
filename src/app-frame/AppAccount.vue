<script setup lang="ts">
/**
 * Account with which people are signed in: their name, which leads to the page about it, and the button that signs them
 * out. The button sends a form, so that it works before the scripts have arrived.
 */
import DbfButton from '../actions/DbfButton.vue'
import DbfNavigationLink from '../navigation/DbfNavigationLink.vue'
import DbfNavigationList from '../navigation/DbfNavigationList.vue'
import type { AppAccount } from './app-identity.ts'

const { account } = defineProps<{
  /** The account. */
  account: AppAccount
}>()

const emit = defineEmits<{
  /** Someone wants to sign out. */
  signOut: [event: SubmitEvent]
}>()
</script>

<template>
  <DbfNavigationList class="app-account">
    <DbfNavigationLink :to="account.to">
      {{ account.name }}<span class="visually-hidden">, mein Konto</span>
    </DbfNavigationLink>
    <li>
      <form
        :action="account.signOutAction"
        method="post"
        @submit="emit('signOut', $event as SubmitEvent)"
      >
        <DbfButton variant="quiet" type="submit">Abmelden</DbfButton>
      </form>
    </li>
  </DbfNavigationList>
</template>
