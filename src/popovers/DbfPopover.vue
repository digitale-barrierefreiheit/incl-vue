<script setup lang="ts">
/**
 * Popover: a small surface that opens with a click beside its button, for a few settings that apply at once, or for a
 * short explanation. The page around it stays in use.
 */
import { onDeactivated, onMounted, useId, useTemplateRef, watch } from 'vue'
import { warnWhen } from '../shared/developer-warnings.ts'
import { ignoreHeldEnter } from '../shared/held-key.ts'
import type { ButtonAttributes } from '../shared/native-attributes.ts'
import { endButtonBar } from '../toolbars/bar-context.ts'
import { isPopoverOpen, usePopover } from './use-popover.ts'

defineOptions({ inheritAttrs: false })

const {
  id: ownId,
  label,
  variant = 'secondary',
} = defineProps<
  ButtonAttributes & {
    /** Id of the button. */
    id?: string
    /** Label of the button, which says what opens. Required unless it stands in the slot `label`. */
    label?: string
    /**
     * How the button looks.
     *
     * @default 'secondary'
     */
    variant?: 'secondary' | 'quiet'
  }
>()

/**
 * Whether the popover is open. It follows the browser, which closes it with the Escape key, with a click beside it and
 * when the app leaves its page.
 */
const open = defineModel<boolean>('open', { default: false })

const slots = defineSlots<{
  /** The explanation or the settings. */
  default(): unknown
  /** Label that is more than text, such as one with a symbol. */
  label?(): unknown
}>()

/**
 * Id of the button if the app gives it none. It names the surface.
 */
const buttonId = useId()

/**
 * Id of the surface, which both buttons name.
 */
const surfaceId = useId()

/**
 * The button, below which the surface stands.
 */
const button = useTemplateRef<HTMLElement>('button')

/**
 * The surface.
 */
const surface = useTemplateRef<HTMLElement>('surface')

/**
 * Takes care of the surface while it is open.
 */
const followBrowser = usePopover(surface)

endButtonBar()

/**
 * Tells the app that the popover has opened or closed.
 *
 * @param change - Change that the browser reports.
 */
function tellApp({ newState }: ToggleEvent): void {
  open.value = newState === 'open'
}

/**
 * Opens or closes the popover for the app.
 *
 * @param isOpen - Whether it shall be open.
 */
function followApp(isOpen: boolean): void {
  const popover = surface.value!
  if (isOpen === isPopoverOpen(popover)) return
  if (isOpen) popover.showPopover({ source: button.value! })
  else popover.hidePopover()
}

onMounted(() => {
  if (isPopoverOpen(surface.value!)) open.value = true
  else followApp(open.value)
  watch(open, followApp, { flush: 'post' })
})
onDeactivated(() => {
  open.value = false
})

warnWhen(() => !label && !slots.label, 'A popover needs a `label`, as a prop or as a slot.')
</script>

<template>
  <button
    v-bind="$attrs"
    :id="ownId ?? buttonId"
    ref="button"
    type="button"
    class="popover-button"
    :class="`button-${variant}`"
    :popovertarget="surfaceId"
    @keydown="ignoreHeldEnter"
  >
    <slot name="label">{{ label }}</slot>
  </button>
  <div
    :id="surfaceId"
    ref="surface"
    class="popover"
    popover
    role="group"
    :aria-labelledby="ownId ?? buttonId"
    @beforetoggle="followBrowser"
    @toggle="tellApp"
  >
    <slot />
    <button
      type="button"
      class="button-secondary popover-close"
      :popovertarget="surfaceId"
      popovertargetaction="hide"
      @keydown="ignoreHeldEnter"
    >
      Schließen
    </button>
  </div>
</template>
