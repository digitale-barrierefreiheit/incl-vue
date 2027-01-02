<script setup lang="ts">
/**
 * Suggestion below a field for a new password: a button that writes one into the field, a sentence that names it, and the
 * way back to what it has replaced.
 */
import { computed, nextTick, ref, useTemplateRef, watch } from 'vue'
import DbfButton from '../actions/DbfButton.vue'
import { bringIntoView } from '../shared/bring-into-view.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import { createPressCheck } from '../shared/second-press.ts'
import { goBack, remember, type PasswordState } from './replaced-passwords.ts'

const { suggest } = defineProps<{
  /** Thinks of a new password. */
  suggest: () => string
}>()

const emit = defineEmits<{
  /** Another password stands in the field. Comes with what screen readers read out. */
  replace: [sentence: string]
}>()

/**
 * Password in the field.
 */
const password = defineModel<string>({ required: true })

/**
 * Whether the password can be read.
 */
const isShown = defineModel<boolean>('shown', { required: true })

/**
 * Suggestion that stands in the field, or nothing as soon as people change it.
 */
const suggestion = ref('')

/**
 * Passwords that can come back.
 */
const replaced = ref<PasswordState[]>([])

/**
 * Sentence that names the suggestion.
 */
const sentence = useTemplateRef<HTMLElement>('sentence')

/**
 * Password in the field and everything that has to come back with it.
 */
const current = computed(() => ({
  password: password.value,
  isShown: isShown.value,
  isSuggested: suggestion.value !== '',
}))

/**
 * Tells a new press on one of the two buttons from the second click of a double click. The first one can bring the other
 * button under the pointer.
 */
const counts = createPressCheck()

/**
 * Writes another password into the field.
 *
 * @param next - The password.
 */
function write(next: PasswordState): void {
  suggestion.value = next.isSuggested ? next.password : ''
  password.value = next.password
  isShown.value = next.isShown
}

/**
 * Brings the sentence into view and reports the change.
 *
 * @param introduction - What screen readers say before the sentence.
 */
async function report(introduction = ''): Promise<void> {
  await nextTick()
  bringIntoView(sentence.value!)
  const words = isShown.value ? sentence.value!.textContent.trim() : ''
  emit('replace', `${introduction} ${words}`.trim())
}

/**
 * Suggests a password that everyone can read.
 *
 * @param press - Click on the button.
 */
function suggestPassword(press: MouseEvent): void {
  if (!counts(press)) return
  replaced.value = remember(replaced.value, current.value)
  write({ password: suggest(), isShown: true, isSuggested: true })
  void report()
}

/**
 * Brings back what stood in the field before, as it was.
 *
 * @param press - Click on the button.
 */
function undo(press: MouseEvent): void {
  if (!counts(press)) return
  const { previous, replaced: others } = goBack(replaced.value, current.value)
  replaced.value = others
  write(previous)
  void report('Im Feld steht wieder das Passwort von vorhin.')
}

watch(password, (changedPassword) => {
  if (changedPassword !== suggestion.value) suggestion.value = ''
})
</script>

<template>
  <div class="field-suggestion">
    <DbfButton variant="secondary" @click="suggestPassword" @keydown="ignoreHeldEnter">
      {{ suggestion ? 'Anderes vorschlagen' : 'Passwort vorschlagen' }}
    </DbfButton>
    <DbfButton
      variant="quiet"
      :hidden="replaced.length === 0"
      @click="undo"
      @keydown="ignoreHeldEnter"
    >
      Rückgängig machen
    </DbfButton>
    <p ref="sentence">
      <template v-if="suggestion">
        Speichere dein neues Passwort oder schreib es auf, bevor du weitergehst. So lautet es, mit
        großen Anfangsbuchstaben und mit Leerzeichen:
        <strong translate="no">{{ suggestion }}</strong>
      </template>
    </p>
  </div>
</template>
