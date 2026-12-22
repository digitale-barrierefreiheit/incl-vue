/**
 * Runtime part of the Nuxt module: `<NuxtLink>` renders the links of the components, so that they
 * open the pages of the app without loading them anew.
 *
 * @module
 */
import { NuxtLink } from '#components'
import { defineNuxtPlugin } from 'nuxt/app'
import { LINK_COMPONENT } from '../links/link-component.ts'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.provide(LINK_COMPONENT, NuxtLink)
})
