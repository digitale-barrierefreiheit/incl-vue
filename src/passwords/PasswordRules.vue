<script setup lang="ts">
/**
 * List of what a new password needs. Each rule gets a check mark as soon as the password meets it, and hidden words that
 * say the same. A comma lets screen readers pause between two rules.
 */
import type { CheckedRule } from './password-rules.ts'

const { rules, ids, started } = defineProps<{
  /** The rules, and how far the password meets them. */
  rules: CheckedRule[]
  /** Id of the words of each rule, by which the input refers to them. */
  ids: string[]
  /** Whether people have begun to write. Before, nothing is missing yet. */
  started: boolean
}>()
</script>

<template>
  <ul class="field-rules" role="list">
    <li v-for="({ text, isMet }, index) in rules" :key="index" :data-met="isMet ? '' : undefined">
      <span :id="ids[index]">{{ text }}<span class="visually-hidden">,</span></span>
      {{ ' ' }}
      <span class="visually-hidden">
        <template v-if="isMet">erfüllt</template>
        <template v-else-if="started">noch nicht erfüllt</template>
      </span>
    </li>
  </ul>
</template>
