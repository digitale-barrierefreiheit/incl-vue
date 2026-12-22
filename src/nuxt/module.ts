/**
 * Nuxt module, which makes the components known in all templates of an app and lets `<NuxtLink>`
 * render their links.
 *
 * @module
 */
import { addComponent, addPlugin, createResolver, defineNuxtModule } from 'nuxt/kit'
import * as publicComponents from '../components.ts'

/**
 * Name of the package, from which the app imports every component that its templates use.
 */
const PACKAGE_NAME = '@digitale-barrierefreiheit/vue'

export default defineNuxtModule({
  meta: { name: PACKAGE_NAME, compatibility: { nuxt: '>=4.0.0' } },
  setup() {
    Object.keys(publicComponents).forEach((name) => {
      addComponent({ name, export: name, filePath: PACKAGE_NAME })
    })
    addPlugin(createResolver(import.meta.url).resolve('./plugin'))
  },
})
