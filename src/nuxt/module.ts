/**
 * Nuxt module, which makes the components known in all templates of an app, lets `<NuxtLink>` render
 * their links and adds the script that shows what people have chosen before a page is painted.
 *
 * @module
 */
import { addComponent, addPlugin, createResolver, defineNuxtModule } from 'nuxt/kit'
import type { Nuxt } from 'nuxt/schema'
import * as publicComponents from '../components.ts'
import { describeHeadScript, HEAD_SCRIPT_FOLDER } from './head-script.ts'

/**
 * Name of the package, from which the app imports every component that its templates use.
 */
const PACKAGE_NAME = '@digitale-barrierefreiheit/vue'

/**
 * Adds the script for the head to all pages, also to those that the server sends empty. The plugin corrects its address in
 * apps that learn only from the server on which they run where they lie.
 *
 * @param nuxt - The app.
 * @param folder - Folder that holds the script.
 */
function addHeadScript(nuxt: Nuxt, folder: string): void {
  const { app } = nuxt.options
  app.head.script ??= []
  app.head.script.push(describeHeadScript(app))
  nuxt.hook('nitro:config', (server) => {
    server.publicAssets ??= []
    server.publicAssets.push({ baseURL: HEAD_SCRIPT_FOLDER, dir: folder, maxAge: 0 })
  })
}

export default defineNuxtModule({
  meta: { name: PACKAGE_NAME, compatibility: { nuxt: '>=4.0.0' } },
  setup(_options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    Object.keys(publicComponents).forEach((name) => {
      addComponent({ name, export: name, filePath: PACKAGE_NAME })
    })
    addPlugin(resolve('./plugin'))
    addHeadScript(nuxt, resolve('../public'))
  },
})
