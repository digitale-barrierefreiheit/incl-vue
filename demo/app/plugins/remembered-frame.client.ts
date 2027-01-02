/**
 * Shows the frame that people have chosen during an earlier visit, as soon as the app runs, and remembers every new
 * choice.
 *
 * @module
 */
import { recall, remember } from '../frame/browser-memory.ts'
import { readChoices, writeChoices } from '../frame/frame-choices.ts'
import { useFrameChoices } from '../frame/use-frame-choices.ts'

export default defineNuxtPlugin((nuxtApp) => {
  const choices = useFrameChoices()
  nuxtApp.hooks.hookOnce('app:suspense:resolve', () => {
    choices.value = readChoices(recall())
    watch(choices, (latest) => remember(writeChoices(latest)), { deep: true })
  })
})
