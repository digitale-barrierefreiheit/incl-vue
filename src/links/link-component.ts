/**
 * Lets the app decide which component renders links, because an app with Nuxt and one without it
 * open their pages with different components.
 *
 * @module
 */
import type { Component, InjectionKey } from 'vue'

/**
 * Key under which an app provides the component that renders its links. The component takes the
 * destination as `to`, leaves the page through the browser if `external` is set, and puts its slot
 * into an `<a>`, as `<NuxtLink>` does.
 */
export const LINK_COMPONENT: InjectionKey<Component> = Symbol('link component')
