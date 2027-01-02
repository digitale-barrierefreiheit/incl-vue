/**
 * Runtime part of the Nuxt module: `<NuxtLink>` renders the links of the components, so that they
 * open the pages of the app without loading them anew, and every page finds the script for its head.
 *
 * @module
 */
import { NuxtLink } from '#components'
import { defineNuxtPlugin, useHead, useRuntimeConfig } from 'nuxt/app'
import { LINK_COMPONENT } from '../links/link-component.ts'
import { describeHeadScript } from './head-script.ts'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.provide(LINK_COMPONENT, NuxtLink)
  useHead({ script: [describeHeadScript(useRuntimeConfig().app)] })
})
