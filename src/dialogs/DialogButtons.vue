<script setup lang="ts">
/**
 * Buttons at the end of a dialog: first the one for its action, then the one that only closes it.
 */
import DbfButton from '../actions/DbfButton.vue'

const { actionLabel, cancelLabel, focused, loading } = defineProps<{
  /** Label of the button for the action. */
  actionLabel: string
  /** Label of the button that closes the dialog, or nothing for a dialog without one. */
  cancelLabel?: string
  /** Whether one of the buttons has the focus first: the one that closes the dialog, if there is one. */
  focused: boolean
  /** Whether the action is still going on. */
  loading: boolean
}>()

const emit = defineEmits<{
  /** Someone closes the dialog. */
  cancel: []
}>()
</script>

<template>
  <DbfButton type="submit" :loading :autofocus="focused && !cancelLabel">{{
    actionLabel
  }}</DbfButton>
  <DbfButton v-if="cancelLabel" variant="secondary" :autofocus="focused" @click="emit('cancel')">
    {{ cancelLabel }}
  </DbfButton>
</template>
