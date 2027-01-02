<script setup lang="ts">
/**
 * Eye at the end of a password field, with which people show the password and hide it again. Its symbol and its name say
 * what the next press does.
 */
import { rememberActions } from '../shared/last-action.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { ButtonAttributes } from '../shared/native-attributes.ts'
import { createPressCheck } from '../shared/second-press.ts'
import { useTooltips } from '../tooltips/use-tooltips.ts'

const { label } = defineProps<
  ButtonAttributes & {
    /** Label of the field. The name of the eye begins with it, so that people tell the eyes of two fields apart. */
    label: string
  }
>()

/**
 * Whether the password can be read.
 */
const isShown = defineModel<boolean>({ required: true })

/**
 * Tells a new press from the second click of a double click.
 */
const counts = createPressCheck()

/**
 * Shows or hides the password.
 *
 * @param press - Click on the eye.
 */
function toggle(press: MouseEvent): void {
  if (counts(press)) isShown.value = !isShown.value
}

rememberActions()
useTooltips()
</script>

<template>
  <button
    class="button-quiet field-password-button"
    type="button"
    @click="toggle"
    @keydown="ignoreHeldEnter"
  >
    <span class="icon" :class="isShown ? 'icon-hide' : 'icon-show'" aria-hidden="true"></span>
    <span class="visually-hidden">{{ label }} {{ isShown ? 'verbergen' : 'anzeigen' }}</span>
  </button>
</template>
