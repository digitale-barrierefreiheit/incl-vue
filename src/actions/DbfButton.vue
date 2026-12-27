<script setup lang="ts">
/**
 * Button that starts an action on the page. A way to another page is a link or a call to action. A
 * button that is not available stays reachable with the keyboard and says why.
 */
import { computed, useId } from 'vue'
import { HiddenFromScreenReaders } from '../shared/HiddenFromScreenReaders.ts'
import { rememberActions } from '../shared/last-action.ts'
import { SLOW_LABEL, USUAL_TIME, useLasting } from '../shared/lasting.ts'
import type { ButtonAttributes } from '../shared/native-attributes.ts'
import { referTo } from '../shared/references.ts'
import StatusMessage from '../shared/StatusMessage.vue'
import { findButtonBar } from '../toolbars/bar-context.ts'
import ReasonPopover from '../toolbars/ReasonPopover.vue'

defineOptions({ inheritAttrs: false })

const {
  ariaDescribedby,
  variant = 'primary',
  direction = 'forward',
  type = 'button',
  loading = false,
  loadingLabel,
  slowLabel = SLOW_LABEL,
  disabledReason,
} = defineProps<
  ButtonAttributes & {
    /** Ids of further descriptions that the app has written. */
    ariaDescribedby?: string
    /**
     * Weight of the action. A page or a section has at most one primary button.
     *
     * @default 'primary'
     */
    variant?: 'primary' | 'secondary' | 'quiet'
    /**
     * Where the action leads. The rounded end of the button points the same way.
     *
     * @default 'forward'
     */
    direction?: 'forward' | 'backward' | 'none'
    /**
     * What the button does in a form.
     *
     * @default 'button'
     */
    type?: 'button' | 'submit' | 'reset'
    /**
     * Whether the action is still going on. The button then shows it and ignores clicks.
     *
     * @default false
     */
    loading?: boolean
    /** What happens while the action goes on, for everyone who does not see the ring. */
    loadingLabel?: string
    /**
     * What the button says besides as soon as its ring stands still, because the action takes longer than usual.
     *
     * @default 'Das dauert länger als sonst.'
     */
    slowLabel?: string
    /**
     * Why the button is not available. The reason stands behind the button as long as it is set, in a toolbar in a
     * popover that opens once people press the button.
     */
    disabledReason?: string
  }
>()

const emit = defineEmits<{
  /** Someone activates the button while it is available and not busy. */
  click: [event: MouseEvent]
}>()

defineSlots<{
  /** Label of the button. */
  default(): unknown
  /** Symbol before the label. */
  icon?(): unknown
  /** Symbol behind the label, only for the next step of a form. */
  trailingIcon?(): unknown
}>()

/**
 * Class of every variant.
 */
const VARIANT_CLASSES = {
  primary: 'button',
  secondary: 'button-secondary',
  quiet: 'button-quiet',
}

/**
 * Class that every direction adds to that of the variant.
 */
const DIRECTION_CLASSES = {
  forward: undefined,
  backward: 'button-backward',
  none: 'button-nondirectional',
}

/**
 * Id of the reason, by which the button refers to it.
 */
const reasonId = useId()

/**
 * Whether the button stands in a toolbar.
 */
const isInBar = findButtonBar() !== undefined

/**
 * Whether clicks have an effect.
 */
const isActive = computed(() => !loading && !disabledReason)

/**
 * Whether the action takes longer than usual.
 */
const isSlow = useLasting(() => loading, USUAL_TIME)

/**
 * What the status below the button says.
 */
const status = computed(() => {
  if (!loading) return undefined
  return isSlow.value ? `${loadingLabel} ${slowLabel}` : loadingLabel
})

/**
 * Reports a click, or keeps it from sending a form while the button has no effect.
 *
 * @param event - Click on the button.
 */
function press(event: MouseEvent): void {
  if (isActive.value) emit('click', event)
  else event.preventDefault()
}

rememberActions()
</script>

<template>
  <button
    v-bind="$attrs"
    :type
    :class="[VARIANT_CLASSES[variant], DIRECTION_CLASSES[direction]]"
    :aria-busy="loading || undefined"
    :aria-disabled="Boolean(disabledReason) || undefined"
    :aria-describedby="referTo(ariaDescribedby, disabledReason && reasonId)"
    @click="press"
  >
    <HiddenFromScreenReaders><slot name="icon" /></HiddenFromScreenReaders>
    <span><slot /></span>
    <HiddenFromScreenReaders><slot name="trailingIcon" /></HiddenFromScreenReaders>
  </button>
  <ReasonPopover v-if="disabledReason && isInBar" :id="reasonId" :reason="disabledReason" />
  <p v-else-if="disabledReason" :id="reasonId">{{ disabledReason }}</p>
  <StatusMessage v-if="loadingLabel" :message="status" />
</template>
