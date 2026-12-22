/**
 * Plugin for apps with Vue, which makes the components known in all templates.
 *
 * @module
 */
import type { Component, Plugin } from 'vue'
import * as publicComponents from './components.ts'

/**
 * Every public component by its name, with its own type.
 */
type PublicComponents = typeof publicComponents

declare module 'vue' {
  /**
   * Components that editors and the type check of an app know in its templates without an import.
   */
  export interface GlobalComponents extends PublicComponents {}
}

/**
 * Every public component by its name.
 */
const components: Record<keyof PublicComponents, Component> = publicComponents

/**
 * Registers every public component in an app, so that no template has to import one.
 */
export const dbfComponents: Plugin = {
  install: (app) => {
    Object.entries(components).forEach(([name, component]) => app.component(name, component))
  },
}
