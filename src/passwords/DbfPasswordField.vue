<script setup lang="ts">
/**
 * Password field: an input that hides its characters until people press the eye in it. With rules it says while people
 * write what a new password still needs, and it may suggest one.
 */
import { computed, nextTick, onMounted, ref, useId, useTemplateRef } from 'vue'
import LabeledField from '../fields/LabeledField.vue'
import { useClearedForm } from '../shared/cleared-form.ts'
import type { ControlAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { useUnreportedText } from '../shared/unreported-text.ts'
import { vEarlyPassword } from './early-password.ts'
import { useLeftPassword } from './left-password.ts'
import { usePasswordLine } from './password-line.ts'
import { checkRules, describeProgress, type DbfPasswordRule } from './password-rules.ts'
import PasswordEye from './PasswordEye.vue'
import PasswordProblem from './PasswordProblem.vue'
import PasswordRules from './PasswordRules.vue'
import PasswordStatus from './PasswordStatus.vue'
import PasswordSuggestion from './PasswordSuggestion.vue'
import { useProgressReports } from './progress-reports.ts'

defineOptions({ inheritAttrs: false })

const {
  label,
  hint,
  error,
  asPageTitle = false,
  autocomplete,
  rules = [],
  problem,
  suggest,
} = defineProps<
  ControlAttributes & {
    /** Name of the password, such as „Neues Passwort“ or „Passwort“. */
    label: string
    /** Sentence that helps to answer. With `rules` it is „Dein Passwort braucht:“ unless there is another one. */
    hint?: string
    /** What is wrong with the password and how to correct it, without the word “Fehler:”. */
    error?: string
    /**
     * Whether the label is the title of the page. Only on a page that asks nothing else.
     *
     * @default false
     */
    asPageTitle?: boolean
    /** Whether the password is new or exists already. Browsers and password managers need to know. */
    autocomplete: 'new-password' | 'current-password'
    /**
     * What a new password needs. Everyone reads it before they write, and sees while they write what is still missing.
     *
     * @default []
     */
    rules?: DbfPasswordRule[]
    /**
     * Returns what to write instead of the characters that the system does not take, or an empty text. Only with a rule
     * that says so, too.
     */
    problem?: (password: string) => string
    /**
     * Returns a new password of several words, each with a capital letter at its start and with spaces between them, as the
     * sentence below the field says. Without it the field suggests none.
     */
    suggest?: () => string
  }
>()

/**
 * The password.
 */
const password = defineModel<string>({ required: true })

/**
 * Input of the field.
 */
const input = useTemplateRef<HTMLInputElement>('input')

/**
 * Whether the password can be read.
 */
const isShown = ref(false)

/**
 * Whether the scripts run that answer the buttons.
 */
const hasScript = ref(false)

/**
 * How often the field has begun anew, and everything in it that remembers a password, too.
 */
const beginnings = ref(0)

/**
 * Start of the ids of the rules.
 */
const ruleId = useId()

/**
 * Ids of the rules.
 */
const ruleIds = computed(() => rules.map((_, index) => `${ruleId}-${index + 1}`))

/**
 * How far the password meets the rules.
 */
const checkedRules = computed(() => checkRules(rules, password.value))

/**
 * What to write instead of characters that the system does not take.
 */
const problemSentence = computed(() => problem?.(password.value) ?? '')

/**
 * What screen readers say about the password once people pause.
 */
const progress = computed(() => {
  const hasNews = password.value !== '' && rules.length > 0 && !problemSentence.value
  return hasNews ? describeProgress(checkedRules.value) : problemSentence.value
})

/**
 * Takes over what stands in the input. Not every program tells the page when it writes there.
 */
const readInput = useUnreportedText(input, password)

/**
 * Sentences that only screen readers read out.
 */
const line = usePasswordLine()

/**
 * When screen readers hear how far the password meets the rules.
 */
const reports = useProgressReports({
  getInput: () => input.value!,
  readInput,
  describe: () => progress.value,
  say: line.say,
})

/**
 * Lets people who write go on at the same place after they have pressed the eye.
 *
 * @param press - Press of the pointer.
 */
function keepFocus(press: MouseEvent): void {
  if (input.value === document.activeElement) press.preventDefault()
}

/**
 * Shows the password or hides it, and says so.
 *
 * @param shows - Whether everyone can read it from now on.
 */
function show(shows: boolean): void {
  readInput()
  isShown.value = shows
  line.say(`Dein Passwort ist jetzt ${shows ? 'zu sehen' : 'verborgen'}.`)
}

/**
 * Says which password stands in the field now. That a suggestion meets the rules is no news.
 *
 * @param sentence - What screen readers read out.
 */
async function sayReplacement(sentence: string): Promise<void> {
  line.say(sentence)
  await nextTick()
  reports.skip()
}

/**
 * Hides the password.
 */
function hide(): void {
  isShown.value = false
}

/**
 * Hides the password at once, and not only when Vue renders the field again: the browser sends it now.
 */
function prepareSending(): void {
  hide()
  input.value!.type = 'password'
}

/**
 * Lets the field be as it was at first, except for its password.
 */
function beginAnew(): void {
  hide()
  beginnings.value += 1
  reports.forget()
  line.clear()
}

/**
 * Forgets the password and everything about it.
 */
function forget(): void {
  password.value = ''
  beginAnew()
}

useLeftPassword({ getForm: () => input.value!.form, prepareSending, hide, forget })
useClearedForm(
  () => input.value!,
  () => {
    readInput()
    beginAnew()
  },
)
onMounted(() => {
  hasScript.value = true
})
</script>

<template>
  <LabeledField
    v-bind="$attrs"
    :label
    :hint="hint ?? (rules.length > 0 ? 'Dein Passwort braucht:' : undefined)"
    :further-notes="referTo(...ruleIds)"
    :error
    :as-page-title
    :has-script
  >
    <template v-if="rules.length > 0" #notes>
      <PasswordRules :rules="checkedRules" :ids="ruleIds" :started="password !== ''" />
    </template>
    <template #default="control">
      <div class="field-password">
        <input
          v-bind="control"
          ref="input"
          v-model="password"
          v-early-password
          class="field-input"
          :type="isShown ? 'text' : 'password'"
          :autocomplete
          autocapitalize="none"
          autocorrect="off"
          spellcheck="false"
        />
        <PasswordEye
          :model-value="isShown"
          :label
          @update:model-value="show"
          @mousedown="keepFocus"
        />
      </div>
      <PasswordProblem v-if="problem" :sentence="problemSentence" :input />
      <PasswordSuggestion
        v-if="suggest"
        :key="beginnings"
        v-model="password"
        v-model:shown="isShown"
        :suggest
        @replace="sayReplacement"
      />
      <PasswordStatus :line />
    </template>
  </LabeledField>
</template>
