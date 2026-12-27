<script setup lang="ts">
/**
 * Button of a toolbar, which starts an action on the content below. One that can do nothing for now stays in its place,
 * turns gray and says why.
 */
import { computed, useId } from 'vue'
import { ControlLabel } from '../shared/ControlLabel.ts'
import { rememberActions } from '../shared/last-action.ts'
import type { ButtonAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import { useTooltips } from '../tooltips/use-tooltips.ts'
import { useButtonFace } from './button-face.ts'
import ReasonPopover from './ReasonPopover.vue'

defineOptions({ inheritAttrs: false })

const {
  ariaDescribedby,
  icon,
  direction = 'forward',
  disabledReason,
} = defineProps<
  ButtonAttributes & {
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /** Name of a symbol, such as `undo`. */
    icon?: string
    /**
     * Where the action leads. The rounded end of the button points the same way.
     *
     * @default 'forward'
     */
    direction?: 'forward' | 'backward'
    /** Why the button can do nothing for now. Without a reason it is available. */
    disabledReason?: string
  }
>()

const emit = defineEmits<{
  /** Someone presses the button while it is available. */
  click: [event: MouseEvent]
}>()

defineSlots<{
  /** The word of the button. Screen readers read it, also if people see only the symbol. */
  default(): unknown
}>()

/**
 * Id of the reason, by which the button refers to it.
 */
const reasonId = useId()

/**
 * What the button shows.
 */
const face = useButtonFace(() => ({ icon, hideLabel: false }))

/**
 * Whether the symbol stands behind the word, because it points to what comes next.
 */
const isIconAtEnd = computed(() => face.value.icon === 'forward')

rememberActions()
useTooltips()
</script>

<template>
  <button
    v-bind="$attrs"
    type="button"
    class="button-secondary"
    :class="{ 'button-backward': direction === 'backward', 'button-icon-only': face.hideLabel }"
    :aria-disabled="Boolean(disabledReason) || undefined"
    :aria-describedby="referTo(ariaDescribedby, disabledReason && reasonId)"
    @click="emit('click', $event)"
  >
    <span v-if="face.icon && !isIconAtEnd" :class="`icon icon-${face.icon}`" aria-hidden="true" />
    <ControlLabel :visually-hidden="face.hideLabel"><slot /></ControlLabel>
    <span v-if="isIconAtEnd" class="icon icon-forward" aria-hidden="true" />
  </button>
  <ReasonPopover v-if="disabledReason" :id="reasonId" :reason="disabledReason" />
</template>
