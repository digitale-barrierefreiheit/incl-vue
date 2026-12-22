/**
 * Describes the components that Nuxt generates for every app, because the library is no app itself.
 *
 * @module
 */
declare module '#components' {
  import type { Component } from 'vue'

  /**
   * Link that opens the pages of an app without loading them anew.
   */
  export const NuxtLink: Component
}
