<script setup lang="ts">
/**
 * Error summary: names all errors of a form at its top after it was sent, and leads to each field. It
 * takes the focus, so that everyone notices that the form was not sent.
 */
import { computed, onMounted, useTemplateRef, watch } from 'vue'
import type { HeadingLevel } from '../shared/heading.ts'
import type { ElementAttributes } from '../shared/native-attributes.ts'
import { goToField } from './field-navigation.ts'
import { TYPE_LABELS } from './notice-types.ts'
import NoticeHeading from './NoticeHeading.vue'
import { showBeginning } from './served-summary.ts'

const {
  title,
  errors,
  headingLevel = 2,
} = defineProps<
  ElementAttributes & {
    /** What has not worked. */
    title: string
    /**
     * Error messages in the order of the fields, each by the id of its field or group. Create a new
     * object only when the form is sent: with every new one the summary takes the focus.
     */
    errors: Record<string, string>
    /**
     * Level of the heading.
     *
     * @default 2
     */
    headingLevel?: HeadingLevel
  }
>()

/**
 * Whether there is anything to correct.
 */
const hasErrors = computed(() => Object.keys(errors).length > 0)

/**
 * Attributes for a page from the server, on which the browser moves the focus without a script.
 */
const serverAttributes = typeof window === 'undefined' ? { autofocus: true } : {}

/**
 * Element of the summary, as long as there are errors.
 */
const summary = useTemplateRef<HTMLElement>('summary')

/**
 * Moves the focus to the summary and shows it from its beginning.
 */
function takeFocus(): void {
  summary.value?.focus({ preventScroll: true })
  summary.value?.scrollIntoView()
}

/**
 * Follows a link to its field, unless someone opens it in another tab or window.
 *
 * @param event - Click on the link.
 * @param id - Id of the field or group that the link names.
 */
function followLink(event: MouseEvent, id: string): void {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey) return
  if (goToField(id)) event.preventDefault()
}

onMounted(() => {
  if (summary.value?.hasAttribute('autofocus')) showBeginning(summary.value)
  else takeFocus()
})

watch(() => errors, takeFocus, { flush: 'post' })
</script>

<template>
  <div
    v-if="hasErrors"
    ref="summary"
    class="notice notice-error error-summary"
    tabindex="-1"
    v-bind="serverAttributes"
  >
    <div role="alert">
      <NoticeHeading :label="TYPE_LABELS.error" :title :heading-level />
      <ul class="link-list" role="list">
        <li v-for="(message, id) in errors" :key="id">
          <a :href="`#${id}`" @click="followLink($event, id)">{{ message }}</a>
        </li>
      </ul>
    </div>
  </div>
</template>
